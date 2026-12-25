import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Ephemeral signing key fallback stays in memory (never written to disk or .env.example)
const SESSION_SECRET = process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

interface AdminCredential {
  salt: string;
  hash: string;
  claimedAt: string;
}

interface EnquiryEntry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  service: string;
  message: string;
  status: 'new' | 'reviewed' | 'responded';
  createdAt: string;
  recipientEmail: string;
  emailDispatched: boolean;
  webhookForwarded: boolean;
}

// Runtime stores (no external database required)
let claimedAdmin: AdminCredential | null = null;
const revokedTokens = new Set<string>();
const enquiries: EnquiryEntry[] = [];
const rateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function hashPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(passcode, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(): { token: string; expiresAt: string } {
  const expiresAtMs = Date.now() + SESSION_TTL_MS;
  const nonce = crypto.randomBytes(16).toString('hex');
  const payload = `${expiresAtMs}.${nonce}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return {
    token: `${payload}.${sig}`,
    expiresAt: new Date(expiresAtMs).toISOString(),
  };
}

function verifySessionToken(token: string): boolean {
  if (!token || revokedTokens.has(token)) {
    return false;
  }
  const parts = token.split('.');
  if (parts.length !== 3) {
    return false;
  }
  const [expiresRaw, nonce, sig] = parts;
  if (!expiresRaw || !nonce || !sig) {
    return false;
  }
  const expiresAtMs = Number(expiresRaw);
  if (!Number.isFinite(expiresAtMs) || Date.now() > expiresAtMs) {
    return false;
  }
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${expiresRaw}.${nonce}`)
    .digest('hex');
  return safeCompareStrings(sig, expectedSig);
}

function extractBearerToken(req: Request): string {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return '';
  }
  return header.slice(7).trim();
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
    return;
  }
  next();
}

function isRateLimited(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const bucket = rateLimitBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + windowMs });
    return false;
  }
  bucket.count += 1;
  return bucket.count > limit;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isValidWebhookUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname.toLowerCase();
    // Block loopback, private RFC1918, and link-local metadata endpoints
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return false;
    }
    if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value.trim().replace(/\0/g, '').slice(0, maxLength);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function stripHeaderBreaks(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function getEnquiryRecipient(): string {
  const configured = (process.env.ENQUIRY_TO_EMAIL || '').trim();
  if (configured && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(configured)) {
    return configured;
  }
  return 'contact@esthman.ng';
}

async function dispatchEnquiryEmail(
  entry: EnquiryEntry
): Promise<{ sent: boolean; provider: 'smtp' | 'resend' | 'none' }> {
  const to = entry.recipientEmail;
  const mailSubject = stripHeaderBreaks(
    `[Website Enquiry ${entry.id}] ${entry.subject}`
  );
  const plainText = [
    `New Website Enquiry — Esthman Integrated Services`,
    `Reference: ${entry.id}`,
    `Date: ${entry.createdAt}`,
    ``,
    `Full Name: ${entry.fullName}`,
    `Email: ${entry.email}`,
    `Phone: ${entry.phone || 'Not provided'}`,
    `Service of Interest: ${entry.service}`,
    `Subject: ${entry.subject}`,
    ``,
    `Message:`,
    entry.message,
  ].join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #0A192F; line-height: 1.6; max-width: 640px;">
      <h2 style="margin: 0 0 8px; color: #0B4EA2;">New Website Enquiry</h2>
      <p style="margin: 0 0 18px; color: #475569; font-size: 13px;">Reference: <strong>${escapeXml(entry.id)}</strong></p>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 14px;">
        <tr><td style="padding: 6px 0; color: #64748B; width: 160px;">Full Name</td><td style="padding: 6px 0;"><strong>${escapeXml(entry.fullName)}</strong></td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Email Address</td><td style="padding: 6px 0;">${escapeXml(entry.email)}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Phone Number</td><td style="padding: 6px 0;">${escapeXml(entry.phone || 'Not provided')}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Service of Interest</td><td style="padding: 6px 0;">${escapeXml(entry.service)}</td></tr>
        <tr><td style="padding: 6px 0; color: #64748B;">Subject</td><td style="padding: 6px 0;">${escapeXml(entry.subject)}</td></tr>
      </table>
      <div style="padding: 14px 16px; background: #F4F7FA; border-radius: 6px; font-size: 14px; white-space: pre-wrap;">${escapeXml(entry.message)}</div>
    </div>
  `.trim();

  // Option 1: SMTP via Nodemailer (recommended for esthman.ng cPanel / business mail)
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const smtpUser = (process.env.SMTP_USER || '').trim();
  const smtpPass = (process.env.SMTP_PASS || '').trim();
  if (smtpHost && smtpUser && smtpPass) {
    try {
      const smtpPort = Number(process.env.SMTP_PORT || 465);
      const smtpSecure =
        (process.env.SMTP_SECURE || '').trim().toLowerCase() === 'false'
          ? false
          : smtpPort === 465;
      const fromAddress = (process.env.SMTP_FROM || smtpUser).trim();

      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        auth: { user: smtpUser, pass: smtpPass },
      });

      await transporter.sendMail({
        from: `"Esthman Website" <${stripHeaderBreaks(fromAddress)}>`,
        to,
        replyTo: stripHeaderBreaks(entry.email),
        subject: mailSubject,
        text: plainText,
        html: htmlBody,
      });
      return { sent: true, provider: 'smtp' };
    } catch (err) {
      console.error('SMTP email dispatch failed:', err);
    }
  }

  // Option 2: Resend HTTP API
  const resendKey = (process.env.RESEND_API_KEY || '').trim();
  if (resendKey) {
    try {
      const fromAddress = (process.env.SMTP_FROM || 'Esthman Website <no-reply@esthman.ng>').trim();
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6000);
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddress,
          to: [to],
          reply_to: stripHeaderBreaks(entry.email),
          subject: mailSubject,
          text: plainText,
          html: htmlBody,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        return { sent: true, provider: 'resend' };
      }
      console.error('Resend email dispatch failed with status:', res.status);
    } catch (err) {
      console.error('Resend email dispatch failed:', err);
    }
  }

  return { sent: false, provider: 'none' };
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '100kb' }));

  // Basic security headers appropriate for iframe preview and production
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'esthman-corporate-site' });
  });

  // Dynamic robots.txt and sitemap.xml
  const publicBaseUrl = (): string => {
    const configured = (process.env.APP_URL || '').trim();
    if (configured && /^https?:\/\//i.test(configured)) {
      return configured.replace(/\/+$/, '');
    }
    return 'https://esthman.ng';
  };

  app.get('/robots.txt', (_req: Request, res: Response) => {
    const base = publicBaseUrl();
    res
      .type('text/plain')
      .send(
        `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${base}/sitemap.xml\n`
      );
  });

  app.get('/sitemap.xml', (_req: Request, res: Response) => {
    const base = publicBaseUrl();
    const routes = [
      { path: '/', priority: '1.0', changefreq: 'weekly' },
      { path: '/about', priority: '0.8', changefreq: 'monthly' },
      { path: '/services', priority: '0.9', changefreq: 'monthly' },
      { path: '/projects', priority: '0.8', changefreq: 'weekly' },
      { path: '/policies', priority: '0.5', changefreq: 'yearly' },
      { path: '/contact', priority: '0.8', changefreq: 'monthly' },
    ];
    const lastmod = new Date().toISOString().split('T')[0];
    const body = routes
      .map(
        (r) =>
          `  <url>\n    <loc>${escapeXml(base + r.path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
      )
      .join('\n');

    res
      .type('application/xml')
      .send(
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
      );
  });

  // Public Contact Enquiry Endpoint
  app.post('/api/enquiries', async (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(`enquiry:${clientIp}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({
        error: 'Too many enquiries submitted from your connection. Please try again shortly or reach us on WhatsApp.',
      });
      return;
    }

    const body = req.body as Record<string, unknown> | undefined;
    if (!body || typeof body !== 'object') {
      res.status(400).json({ error: 'Invalid enquiry payload.' });
      return;
    }

    // Anti-spam honeypot field — silently accept without storing
    const honeypot = sanitizeText(body.companyWebsite, 200);
    if (honeypot.length > 0) {
      res.status(200).json({
        ok: true,
        id: 'received',
        receivedAt: new Date().toISOString(),
        webhookForwarded: false,
      });
      return;
    }

    const fullName = sanitizeText(body.fullName, 120);
    const email = sanitizeText(body.email, 160);
    const phone = sanitizeText(body.phone, 40);
    const subject = sanitizeText(body.subject, 160);
    const service = sanitizeText(body.service, 100);
    const message = sanitizeText(body.message, 3000);

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) {
      fieldErrors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      fieldErrors.email = 'Please provide a valid email address.';
    }
    if (phone.length > 0 && !/^[+\d\s()\-]{7,25}$/.test(phone)) {
      fieldErrors.phone = 'Please enter a valid phone number.';
    }
    if (subject.length < 3) {
      fieldErrors.subject = 'Please enter a brief subject for your enquiry.';
    }
    if (message.length < 15) {
      fieldErrors.message = 'Please share a few details about your project or enquiry (minimum 15 characters).';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const entry: EnquiryEntry = {
      id: `ENQ-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
      fullName,
      email,
      phone,
      subject,
      service: service || 'General Enquiry',
      message,
      status: 'new',
      createdAt: new Date().toISOString(),
      recipientEmail: getEnquiryRecipient(),
      emailDispatched: false,
      webhookForwarded: false,
    };

    const emailResult = await dispatchEnquiryEmail(entry);
    entry.emailDispatched = emailResult.sent;

    const webhookUrl = (process.env.ENQUIRY_WEBHOOK_URL || '').trim();
    if (webhookUrl && isValidWebhookUrl(webhookUrl)) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const webhookRes = await fetch(webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: 'esthman.ng',
            ...entry,
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);
        entry.webhookForwarded = webhookRes.ok;
      } catch (err) {
        console.error('Enquiry webhook dispatch failed:', err);
      }
    }

    enquiries.unshift(entry);
    if (enquiries.length > 500) {
      enquiries.pop();
    }

    res.status(201).json({
      ok: true,
      id: entry.id,
      receivedAt: entry.createdAt,
      recipientEmail: entry.recipientEmail,
      emailDispatched: entry.emailDispatched,
      emailProvider: emailResult.provider,
      webhookForwarded: entry.webhookForwarded,
    });
  });

  // Admin Auth Status
  app.get('/api/admin/status', (_req: Request, res: Response) => {
    const envConfigured = getEnvPasscode().length > 0;
    res.json({
      envConfigured,
      needsSetup: !envConfigured && claimedAdmin === null,
      authenticated: false,
    });
  });

  // One-time setup claim when ADMIN_PASSCODE env var is not configured
  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (getEnvPasscode().length > 0) {
      res.status(409).json({
        error: 'An administrator passcode is already configured in the environment.',
      });
      return;
    }
    if (claimedAdmin !== null) {
      res.status(409).json({
        error: 'Administrator access has already been initialized. Please sign in.',
      });
      return;
    }

    const passcode = sanitizeText((req.body as Record<string, unknown>)?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Choose a passcode with at least 8 characters.' });
      return;
    }

    const { salt, hash } = hashPasscode(passcode);
    claimedAdmin = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };

    const session = signSessionToken();
    res.status(201).json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      mode: 'claimed',
    });
  });

  // Admin Sign-In
  app.post('/api/admin/login', (req: Request, res: Response) => {
    const clientIp = getClientIp(req);
    if (isRateLimited(`login:${clientIp}`, 12, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many sign-in attempts. Please wait before trying again.' });
      return;
    }

    const passcode = sanitizeText((req.body as Record<string, unknown>)?.passcode, 128);
    if (!passcode) {
      res.status(400).json({ error: 'Please enter the administrator passcode.' });
      return;
    }

    const envPasscode = getEnvPasscode();
    let valid = false;

    if (envPasscode.length > 0) {
      // Environment passcode always takes precedence over any claimed fallback
      valid = safeCompareStrings(passcode, envPasscode);
    } else if (claimedAdmin) {
      const attempt = hashPasscode(passcode, claimedAdmin.salt);
      valid = safeCompareStrings(attempt.hash, claimedAdmin.hash);
    } else {
      res.status(409).json({
        error: 'Administrator access has not been set up yet.',
        needsSetup: true,
      });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Incorrect passcode. Please try again.' });
      return;
    }

    const session = signSessionToken();
    res.json({
      ok: true,
      token: session.token,
      expiresAt: session.expiresAt,
      mode: envPasscode.length > 0 ? 'env' : 'claimed',
    });
  });

  // Admin Sign-Out
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) {
      revokedTokens.add(token);
    }
    res.json({ ok: true });
  });

  // Protected Enquiries Endpoints
  app.get('/api/admin/enquiries', requireAdminAuth, (_req: Request, res: Response) => {
    res.json({ enquiries });
  });

  app.patch('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const targetId = req.params.id;
    const status = sanitizeText((req.body as Record<string, unknown>)?.status, 20);
    if (status !== 'new' && status !== 'reviewed' && status !== 'responded') {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const found = enquiries.find((item) => item.id === targetId);
    if (!found) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    found.status = status;
    res.json({ ok: true, enquiry: found });
  });

  app.delete('/api/admin/enquiries/:id', requireAdminAuth, (req: Request, res: Response) => {
    const targetId = req.params.id;
    const idx = enquiries.findIndex((item) => item.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    enquiries.splice(idx, 1);
    res.json({ ok: true });
  });

  // Vite dev middleware or static dist hosting
  if (!IS_PROD) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(
        express.static(distDir, {
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) {
              res.setHeader('Cache-Control', 'no-cache, must-revalidate');
            } else if (/\/assets\/index-[^/]+\.(js|css)$/.test(filePath)) {
              res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
            } else if (/\.(webp|jpg|jpeg|png|svg|ico|woff2?)$/i.test(filePath)) {
              res.setHeader('Cache-Control', 'public, max-age=604800');
            }
          },
        })
      );
      app.get('*', (req: Request, res: Response) => {
        if (req.path.startsWith('/api/')) {
          res.status(404).json({ error: 'API route not found.' });
          return;
        }
        res.setHeader('Cache-Control', 'no-cache, must-revalidate');
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Esthman Integrated Services server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
