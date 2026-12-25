export function normalizePhoneDigits(raw: string): string {
  return (raw || '').replace(/[^\d]/g, '');
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string | null {
  const digits = normalizePhoneDigits(rawNumber);
  if (digits.length < 10) {
    return null;
  }
  const encoded = encodeURIComponent(
    message ||
      'Hello Esthman Integrated Services. I visited your website and would like to make an enquiry about your services.'
  );
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function safeHref(raw: string): string | null {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function safeImageSrc(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) {
    return '';
  }
  if (trimmed.startsWith('/')) {
    return trimmed;
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,/i.test(trimmed)) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}
