import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { SiteContent } from '../types/site';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { ContactEnquiryForm } from '../components/ContactEnquiryForm';

interface ContactPageProps {
  content: SiteContent;
  preselectedService?: string;
}

export function ContactPage({ content, preselectedService }: ContactPageProps) {
  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappMessage
  );

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="relative bg-[#061121] text-white overflow-hidden min-h-[260px] lg:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/assets/optimized/hero-contact.webp"
            alt="Contact Esthman Integrated Services"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061121]/78 via-[#0A192F]/45 to-transparent"
          />
        </div>
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-4">
          <p className="text-sm font-medium text-cyan-300">Contact Us</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl leading-[1.1]">
            {content.ctaBanner.heading}
          </h1>
          <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed">
            {content.ctaBanner.subheading}
          </p>
        </div>
      </section>

      <section className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            {/* Official Contact Details */}
            <div className="lg:col-span-5 space-y-8">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#0B4EA2]">Direct Channels</p>
                <h2 className="text-2xl font-bold text-[#0A192F]">
                  Corporate Contact Details
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  Reach Esthman Integrated Services directly by phone, email, WhatsApp, or visit
                  our office in Uyo during operating hours.
                </p>
              </div>

              <div className="divide-y divide-slate-200 border-y border-slate-200">
                <div className="py-5 flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-semibold text-slate-500">Telephone</h3>
                    {content.contact.phoneVerified ? (
                      <div className="flex flex-wrap gap-x-3 gap-y-1">
                        {content.contact.phoneDisplay
                          .split(',')
                          .map((p) => p.trim())
                          .filter(Boolean)
                          .map((phone) => (
                            <a
                              key={phone}
                              href={`tel:${phone.replace(/[^\d+]/g, '')}`}
                              className="text-base font-medium text-[#0A192F] hover:text-[#0B4EA2] transition-colors tabular-nums"
                            >
                              {phone}
                            </a>
                          ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-600">
                        {content.contact.phoneDisplay}
                      </p>
                    )}
                  </div>
                </div>

                <div className="py-5 flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-slate-500">Official Email</h3>
                    {content.contact.emailVerified ? (
                      <a
                        href={`mailto:${content.contact.email}`}
                        className="text-base font-medium text-[#0A192F] hover:text-[#0B4EA2] transition-colors break-all"
                      >
                        {content.contact.email}
                      </a>
                    ) : (
                      <p className="text-sm text-slate-600">{content.contact.email}</p>
                    )}
                  </div>
                </div>

                <div className="py-5 flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-slate-500">Office Address</h3>
                    <p className="text-sm sm:text-base text-slate-700 leading-snug">
                      {content.contact.officeAddress}
                    </p>
                  </div>
                </div>

                <div className="py-5 flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#0B4EA2] shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-xs font-semibold text-slate-500">Operating Hours</h3>
                    <p className="text-sm sm:text-base text-slate-700 leading-snug">
                      {content.contact.businessHours}
                    </p>
                  </div>
                </div>
              </div>

              {/* WhatsApp Direct Card */}
              <div className="bg-[#0A192F] text-white rounded-lg p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-cyan-300 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h3 className="text-base font-semibold">WhatsApp Enquiry</h3>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      {whatsappUrl
                        ? 'Reach our team directly on WhatsApp with a prefilled project enquiry message.'
                        : 'Configure your verified company WhatsApp number in the Admin Console to activate direct wa.me messaging.'}
                    </p>
                  </div>
                </div>
                {whatsappUrl ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-md bg-cyan-500 hover:bg-cyan-400 text-[#0A192F] text-sm font-semibold transition-colors"
                  >
                    <span>Open WhatsApp Chat</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                ) : (
                  <p className="text-xs font-mono text-cyan-200/80">
                    Prefilled message ready · awaiting verified number
                  </p>
                )}
              </div>
            </div>

            {/* Enquiry Form */}
            <div className="lg:col-span-7 bg-[#F4F7FA] border border-slate-200 rounded-lg p-6 sm:p-10 space-y-6">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-[#0A192F]">
                  Send a Project Enquiry
                </h2>
                <p className="text-sm text-slate-600">
                  Enquiries submitted below are directed to{' '}
                  <a
                    href={`mailto:${content.contact.email || 'contact@esthman.ng'}`}
                    className="font-medium text-[#0B4EA2] hover:underline"
                  >
                    {content.contact.email || 'contact@esthman.ng'}
                  </a>
                  .
                </p>
              </div>
              <ContactEnquiryForm
                services={content.services}
                preselectedService={preselectedService}
                recipientEmail={content.contact.emailVerified ? content.contact.email : 'contact@esthman.ng'}
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
