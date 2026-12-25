import { ArrowRight, Check } from 'lucide-react';
import type { PageRoute, SiteContent } from '../types/site';
import { SafeImage } from '../components/SafeImage';

interface ServicesPageProps {
  content: SiteContent;
  onNavigate: (route: PageRoute, servicePreset?: string) => void;
}

export function ServicesPage({ content, onNavigate }: ServicesPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="relative bg-[#061121] text-white overflow-hidden min-h-[260px] lg:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/assets/optimized/hero-services.webp"
            alt="Esthman Integrated Services construction operations"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061121]/90 via-[#0A192F]/70 to-[#0A192F]/20"
          />
        </div>
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-4">
          <p className="text-sm font-medium text-cyan-300">Our Services</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl leading-[1.1]">
            Building, civil engineering and project management solutions.
          </h1>
          <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed">
            Focused technical capabilities tailored to deliver durable structures, resilient
            infrastructure, and accountable project execution.
          </p>
        </div>
      </section>

      {/* Services Overview & Subsections */}
      <section className="py-14 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Exact introductory paragraph */}
          <div className="max-w-4xl space-y-5">
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
              Esthman Integrated Services delivers end-to-end construction, civil engineering, and
              project management solutions across the infrastructure and built environment value
              chain. The company’s services are structured to support projects from concept to
              completion, ensuring quality, safety, cost control, and timely delivery.
            </p>

            {/* Quick jump index */}
            <nav aria-label="Service sections" className="flex flex-wrap gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm">
              {content.services.map((service) => (
                <a
                  key={service.id}
                  href={`#${service.id}`}
                  className="text-[#0B4EA2] hover:text-[#093E82] hover:underline font-medium transition-colors"
                >
                  {service.index}. {service.title}
                </a>
              ))}
            </nav>
          </div>

          {/* All 10 Service Subsections */}
          <div className="divide-y divide-slate-200 border-t border-slate-200">
            {content.services.map((service, idx) => {
              const reversed = idx % 2 === 1;
              return (
                <article
                  key={service.id}
                  id={service.id}
                  className="py-12 lg:py-16 scroll-mt-28"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
                    <div
                      className={`lg:col-span-5 ${reversed ? 'lg:order-2' : 'lg:order-1'}`}
                    >
                      <div className="h-64 sm:h-80 lg:h-full min-h-[280px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                        <SafeImage
                          src={service.imageUrl}
                          alt={service.title}
                          loading={idx < 2 ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover"
                          fallbackTitle={service.title}
                        />
                      </div>
                    </div>

                    <div
                      className={`lg:col-span-7 flex flex-col justify-center space-y-5 ${
                        reversed ? 'lg:order-1' : 'lg:order-2'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs font-mono text-[#0284C7] tabular-nums">
                          {service.index}.
                        </p>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A192F]">
                          {service.title}
                        </h2>
                      </div>

                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 pt-1">
                        {service.scope.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm sm:text-base text-slate-700 leading-snug"
                          >
                            <Check className="w-4 h-4 text-[#0B4EA2] shrink-0 mt-1" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => onNavigate('/contact', service.title)}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B4EA2] hover:text-[#093E82] group cursor-pointer"
                        >
                          <span>Enquire about {service.title}</span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Closing Statement from official Services document */}
      <section className="py-16 lg:py-20 bg-[#F4F7FA] border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <p className="text-lg sm:text-2xl font-semibold text-[#0A192F] leading-relaxed">
            We are a full-spectrum construction and infrastructure development company capable of
            delivering complex projects with precision, professionalism, and long-term value.
          </p>
          <div>
            <button
              type="button"
              onClick={() => onNavigate('/contact')}
              className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <span>Discuss Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
