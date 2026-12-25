import { ArrowRight, MessageCircle, Mail } from 'lucide-react';
import type { PageRoute, SiteContent } from '../types/site';
import { buildWhatsAppUrl } from '../utils/whatsapp';
import { SafeImage } from '../components/SafeImage';

interface HomePageProps {
  content: SiteContent;
  onNavigate: (route: PageRoute, servicePreset?: string) => void;
}

export function HomePage({ content, onNavigate }: HomePageProps) {

  const whatsappUrl = buildWhatsAppUrl(
    content.contact.whatsappNumber,
    content.contact.whatsappMessage
  );

  return (
    <div className="bg-white">
      {/* A. Cinematic Full-Width Hero */}
      <section className="relative bg-[#061121] text-white overflow-hidden">
        <div className="relative min-h-[560px] lg:min-h-[650px] flex items-end lg:items-center">
          <div className="absolute inset-0">
            <SafeImage
              src={content.hero.imageUrl}
              alt="Modern commercial reinforced concrete building under construction at dusk"
              loading="eager"
              fetchPriority="high"
              className="w-full h-full object-cover object-center"
              fallbackTitle={content.hero.companyLabel}
            />
            {/* Measured contrast scrim ensuring > 4.5:1 WCAG contrast */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#061121]/92 via-[#0A192F]/78 to-[#0A192F]/35"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#061121]/85 via-transparent to-[#061121]/30"
            />
          </div>

          <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
            <div className="max-w-3xl space-y-6 animate-fade-in-up">
              <div className="flex flex-wrap items-center gap-3 text-sm font-medium text-cyan-300">
                <span>{content.hero.companyLabel}</span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span className="text-slate-200 font-normal">
                  {content.hero.tagline}
                </span>
              </div>

              <h1 className="font-[var(--font-display)] font-bold tracking-tight text-white leading-[1.08] text-[clamp(2.25rem,4.5vw,3.75rem)]">
                {content.hero.headline}
              </h1>

              <p className="text-base sm:text-lg text-slate-200/95 leading-relaxed max-w-2xl">
                {content.hero.supportingText}
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => onNavigate('/services')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A192F]"
                >
                  <span>{content.hero.primaryCtaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('/contact')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-white/30 bg-white/5 hover:bg-white/15 text-white text-sm font-semibold whitespace-nowrap backdrop-blur-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  <span>{content.hero.secondaryCtaLabel}</span>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Disciplined bottom corporate foundation strip (verified facts only) */}
        <div className="relative z-10 border-t border-white/10 bg-[#0A192F]/90 backdrop-blur-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div className="flex flex-col sm:border-r border-white/10 sm:pr-6">
              <span className="text-xs font-mono text-cyan-300">01</span>
              <span className="font-medium text-white mt-0.5">Building Construction</span>
            </div>
            <div className="flex flex-col sm:border-r border-white/10 sm:px-6">
              <span className="text-xs font-mono text-cyan-300">02</span>
              <span className="font-medium text-white mt-0.5">Civil Engineering &amp; Infrastructure</span>
            </div>
            <div className="flex flex-col sm:pl-6">
              <span className="text-xs font-mono text-cyan-300">03</span>
              <span className="font-medium text-white mt-0.5">Project Management</span>
            </div>
          </div>
        </div>
      </section>

      {/* B. Company Introduction */}
      <section className="py-20 lg:py-24 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <div className="space-y-3">
                <p className="text-sm font-medium text-[#0B4EA2]">
                  Company Introduction
                </p>
                <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A192F] leading-tight">
                  Engineering structures built to stand the test of time.
                </h2>
              </div>

              <div className="space-y-4 text-base text-slate-600 leading-relaxed max-w-xl">
                {content.company.overviewParagraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="pt-2">
                <p className="text-sm font-medium text-[#0A192F] italic">
                  “{content.company.positioningQuote}”
                </p>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={() => onNavigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4EA2] hover:text-[#093E82] group cursor-pointer"
                >
                  <span>Learn More About Us</span>
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-72 sm:h-96 lg:h-full min-h-[340px] rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                <SafeImage
                  src={content.company.aboutImageUrl}
                  alt="Civil engineers and project managers reviewing blueprints overlooking an active construction site"
                  className="w-full h-full object-cover"
                  fallbackTitle="Engineering & Site Oversight"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* C. Core Services */}
      <section className="py-20 lg:py-24 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div className="space-y-3 max-w-2xl">
              <p className="text-sm font-medium text-[#0B4EA2]">Core Services</p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#0A192F]">
                Integrated building, civil and project delivery capabilities.
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/services')}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#0A192F] hover:text-[#0B4EA2] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore All Services</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {content.services
              .filter((s) =>
                ['building-construction', 'civil-engineering', 'project-management'].includes(
                  s.id
                )
              )
              .slice(0, 3)
              .map((service) => (
              <article
                key={service.id}
                className="group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:border-[#0B4EA2]/40 hover:shadow-md"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <SafeImage
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    fallbackTitle={service.title}
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <p className="text-xs font-mono text-[#0284C7] tabular-nums mb-2">
                    {service.index}. Service Area
                  </p>
                  <h3 className="text-xl font-semibold text-[#0A192F] leading-snug mb-3">
                    {service.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed flex-1">
                    {service.shortDescription}
                  </p>
                  <div className="pt-5 mt-5 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => onNavigate('/services')}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B4EA2] hover:text-[#093E82] cursor-pointer"
                    >
                      <span>Learn More</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* D. Why Choose Esthman Integrated Services */}
      <section className="py-20 lg:py-24 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
            <div className="lg:col-span-4 space-y-4">
              <p className="text-sm font-medium text-[#0B4EA2]">
                Why Choose Us
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-[#0A192F] leading-tight">
                Dependable execution grounded in engineering discipline.
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                From initial feasibility and site planning through structural delivery and handover,
                our focus remains quality workmanship and clear accountability.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
              {content.whyChoose.map((item, idx) => (
                <div
                  key={item.id}
                  className="pt-5 border-t border-slate-200 space-y-2"
                >
                  <span className="text-xs font-mono text-[#0284C7] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="text-lg font-semibold text-[#0A192F]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* F. Corporate Commitment Band */}
      <section className="py-20 lg:py-24 bg-[#0A192F] bg-blueprint-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-sm font-medium text-cyan-300">
                Corporate Commitment
              </p>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight text-white">
                {content.commitment.heading}
              </h2>
              <p className="text-base text-slate-300 leading-relaxed">
                {content.commitment.body}
              </p>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6">
              {content.commitment.pillars.map((pillar, idx) => (
                <div
                  key={pillar.title}
                  className="pt-5 border-t border-cyan-400/35 space-y-2.5"
                >
                  <span className="text-xs font-mono text-cyan-300 tabular-nums">
                    0{idx + 1}
                  </span>
                  <h3 className="text-base font-semibold text-white">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* G. Contact & Enquiry Section */}
      <section className="py-20 lg:py-24 bg-[#F4F7FA] bg-blueprint-subtle">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-sm font-medium text-[#0B4EA2]">
            Start a Conversation
          </p>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#0A192F] leading-tight">
            {content.ctaBanner.heading}
          </h2>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {content.ctaBanner.subheading}
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
            >
              <span>Contact Us</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-[#0A192F]/20 bg-white hover:bg-slate-50 text-[#0A192F] text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#0B4EA2]" />
                <span>WhatsApp Enquiry</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-[#0A192F]/20 bg-white hover:bg-slate-50 text-[#0A192F] text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-[#0B4EA2]" />
                <span>WhatsApp Enquiry</span>
              </button>
            )}

            {content.contact.emailVerified ? (
              <a
                href={`mailto:${content.contact.email}`}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold whitespace-nowrap transition-colors"
              >
                <Mail className="w-4 h-4 text-slate-600" />
                <span>{content.contact.email}</span>
              </a>
            ) : null}
          </div>
        </div>
      </section>

    </div>
  );
}
