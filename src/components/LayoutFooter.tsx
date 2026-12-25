import { ArrowUpRight, Mail, MapPin, Phone, Shield } from 'lucide-react';
import type { PageRoute, SiteContent } from '../types/site';
import { buildWhatsAppUrl, safeHref } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface LayoutFooterProps {
  content: SiteContent;
  onNavigate: (route: PageRoute) => void;
}

export function LayoutFooter({ content, onNavigate }: LayoutFooterProps) {
  const currentYear = new Date().getFullYear();
  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappMessage
  );

  const verifiedSocials = [
    { label: 'LinkedIn', url: safeHref(content.socials.linkedin) },
    { label: 'Instagram', url: safeHref(content.socials.instagram) },
    { label: 'Facebook', url: safeHref(content.socials.facebook) },
    { label: 'X', url: safeHref(content.socials.xTwitter) },
  ].filter((item): item is { label: string; url: string } => item.url !== null);

  return (
    <footer className="bg-[#0A192F] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="inline-flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-md"
            >
              <BrandLogo variant="dark" />
            </a>
            <p className="text-sm leading-relaxed text-slate-300/90 max-w-sm">
              A forward-thinking construction and infrastructure development company in Nigeria,
              delivering building, civil engineering, and project management solutions that stand
              the test of time.
            </p>
            <p className="text-xs font-medium tracking-wide text-cyan-300">
              {content.company.tagline}
            </p>

            {verifiedSocials.length > 0 ? (
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {verifiedSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors"
                  >
                    <span>{social.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                ))}
              </div>
            ) : null}
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="text-sm font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2.5 text-sm">
              {(
                [
                  { label: 'Home', route: '/' },
                  { label: 'About Us', route: '/about' },
                  { label: 'Projects', route: '/projects' },
                  { label: 'Policies', route: '/policies' },
                  { label: 'Contact Us', route: '/contact' },
                ] as const
              ).map((link) => (
                <li key={link.route}>
                  <a
                    href={link.route}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.route);
                    }}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Column */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Core Services</h3>
            <ul className="space-y-2.5 text-sm">
              {content.services.map((service) => (
                <li key={service.id}>
                  <a
                    href="/services"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate('/services');
                    }}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {service.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Column */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Contact</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <span className="text-slate-300/90 leading-snug">
                  {content.contact.officeAddress}
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                {content.contact.phoneVerified ? (
                  <div className="flex flex-wrap gap-x-2 gap-y-1">
                    {content.contact.phoneDisplay
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean)
                      .map((phone) => (
                        <a
                          key={phone}
                          href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                          className="text-slate-300 hover:text-white transition-colors tabular-nums"
                        >
                          {phone}
                        </a>
                      ))}
                  </div>
                ) : (
                  <span className="text-slate-400">{content.contact.phoneDisplay}</span>
                )}
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                {content.contact.emailVerified ? (
                  <a
                    href={`mailto:${content.contact.email}`}
                    className="text-slate-300 hover:text-white transition-colors break-all"
                  >
                    {content.contact.email}
                  </a>
                ) : (
                  <span className="text-slate-400">{content.contact.email}</span>
                )}
              </li>
              {whatsappUrl ? (
                <li className="pt-1">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    <span>Message on WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {currentYear} {content.company.name}. All rights reserved. · esthman.ng
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href="/policies"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/policies');
              }}
              className="hover:text-white transition-colors"
            >
              Corporate Policies
            </a>
            <span aria-hidden="true">·</span>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/admin');
              }}
              className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin Console</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
