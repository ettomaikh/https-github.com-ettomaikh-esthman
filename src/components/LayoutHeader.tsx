import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import type { ContactInfo, PageRoute } from '../types/site';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { BrandLogo } from './BrandLogo';

interface LayoutHeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
  contact: ContactInfo;
}

const NAV_ITEMS: Array<{ label: string; route: PageRoute }> = [
  { label: 'Home', route: '/' },
  { label: 'About', route: '/about' },
  { label: 'Services', route: '/services' },
  { label: 'Projects', route: '/projects' },
  { label: 'Policies', route: '/policies' },
  { label: 'Contact', route: '/contact' },
];

export function LayoutHeader({ currentRoute, onNavigate, contact }: LayoutHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(contact.whatsappNumber, contact.whatsappMessage);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [drawerOpen]);

  const handleLinkClick = (route: PageRoute) => {
    setDrawerOpen(false);
    onNavigate(route);
  };

  return (
    <header
      className={`sticky top-0 z-40 w-full transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200'
          : 'bg-white border-b border-slate-100'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 md:h-24 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand mark */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('/');
          }}
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2] rounded-md whitespace-nowrap shrink-0"
          aria-label="Esthman Integrated Services Home"
        >
          <span className="hidden sm:inline-flex">
            <BrandLogo variant="light" />
          </span>
          <span className="inline-flex sm:hidden">
            <BrandLogo variant="light" compact />
          </span>
        </a>

        {/* Zone 2: Primary navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <a
                key={item.route}
                href={item.route}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.route);
                }}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2] rounded-sm ${
                  active
                    ? 'text-[#0B4EA2]'
                    : 'text-slate-700 hover:text-[#0A192F]'
                }`}
              >
                {item.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 -bottom-0.5 h-0.5 transition-opacity duration-200 ${
                    active ? 'bg-[#06B6D4] opacity-100' : 'bg-[#0B4EA2] opacity-0'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Primary action (WhatsApp badge image) + Mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with us on WhatsApp"
              className="hidden lg:inline-flex items-center shrink-0 rounded-md transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B4EA2]"
            >
              <img
                src="/assets/optimized/whatsapp-badge.webp"
                alt="Chat with us on WhatsApp"
                className="h-10 w-auto object-contain select-none"
              />
            </a>
          ) : (
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('/contact');
              }}
              aria-label="Chat with us on WhatsApp"
              title="Add your WhatsApp number in the Admin Console to activate direct wa.me chat"
              className="hidden lg:inline-flex items-center shrink-0 rounded-md transition-transform duration-150 hover:scale-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B4EA2]"
            >
              <img
                src="/assets/optimized/whatsapp-badge.webp"
                alt="Chat with us on WhatsApp"
                className="h-10 w-auto object-contain select-none"
              />
            </a>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-slate-200 text-slate-800 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2]"
          >
            {drawerOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {drawerOpen ? (
        <div
          className="lg:hidden fixed inset-x-0 top-20 bottom-0 z-50 bg-[#0A192F]/40 backdrop-blur-xs"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="bg-white border-b border-slate-200 shadow-xl px-4 pt-3 pb-6"
            onClick={(e) => e.stopPropagation()}
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-slate-100">
              {NAV_ITEMS.map((item) => {
                const active = currentRoute === item.route;
                return (
                  <a
                    key={item.route}
                    href={item.route}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick(item.route);
                    }}
                    className={`py-3.5 px-2 text-base font-medium transition-colors flex items-center justify-between ${
                      active ? 'text-[#0B4EA2]' : 'text-slate-800 hover:text-[#0B4EA2]'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active ? (
                      <span className="text-xs font-mono text-[#06B6D4]">Current</span>
                    ) : null}
                  </a>
                );
              })}
            </nav>

            <div className="mt-5 pt-4 border-t border-slate-100 flex justify-center">
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Chat with us on WhatsApp"
                  className="inline-flex items-center justify-center rounded-md transition-transform duration-150 hover:scale-[1.02]"
                >
                  <img
                    src="/assets/optimized/whatsapp-badge.webp"
                    alt="Chat with us on WhatsApp"
                    className="h-12 w-auto object-contain select-none"
                  />
                </a>
              ) : (
                <a
                  href="/contact"
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick('/contact');
                  }}
                  aria-label="Chat with us on WhatsApp"
                  className="inline-flex items-center justify-center rounded-md transition-transform duration-150 hover:scale-[1.02]"
                >
                  <img
                    src="/assets/optimized/whatsapp-badge.webp"
                    alt="Chat with us on WhatsApp"
                    className="h-12 w-auto object-contain select-none"
                  />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : null}
    </header>
  );
}
