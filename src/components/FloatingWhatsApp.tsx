import type { ContactInfo, PageRoute } from '../types/site';
import { buildWhatsAppUrl } from '../utils/whatsapp';

interface FloatingWhatsAppProps {
  contact: ContactInfo;
  onNavigate: (route: PageRoute) => void;
}

export function FloatingWhatsApp({ contact, onNavigate }: FloatingWhatsAppProps) {
  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber, contact.whatsappMessage);

  if (whatsappUrl) {
    return (
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Esthman Integrated Services on WhatsApp"
        className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center rounded-md transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 drop-shadow-xl"
      >
        <img
          src="/assets/optimized/whatsapp-badge.webp"
          alt="Chat with us on WhatsApp"
          className="h-11 sm:h-12 md:h-14 w-auto object-contain select-none"
        />
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onNavigate('/contact')}
      aria-label="Chat with Esthman Integrated Services on WhatsApp"
      title="Set verified WhatsApp number in Admin Console to link directly"
      className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-40 inline-flex items-center rounded-md transition-transform duration-200 hover:-translate-y-0.5 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 drop-shadow-xl cursor-pointer"
    >
      <img
        src="/assets/optimized/whatsapp-badge.webp"
        alt="Chat with us on WhatsApp"
        className="h-11 sm:h-12 md:h-14 w-auto object-contain select-none"
      />
    </button>
  );
}
