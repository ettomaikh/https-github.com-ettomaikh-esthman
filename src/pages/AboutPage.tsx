import { ArrowRight } from 'lucide-react';
import type { PageRoute, SiteContent } from '../types/site';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  content: SiteContent;
  onNavigate: (route: PageRoute) => void;
}

export function AboutPage({ content, onNavigate }: AboutPageProps) {
  return (
    <div className="bg-white">
      {/* Page Header */}
      <section className="relative bg-[#061121] text-white overflow-hidden min-h-[260px] lg:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/assets/optimized/hero-about.webp"
            alt="About Esthman Integrated Services"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061121]/90 via-[#0A192F]/70 to-[#0A192F]/15"
          />
        </div>
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-4">
          <p className="text-sm font-medium text-cyan-300">About Us</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl leading-[1.1]">
            {content.company.name}
          </h1>
          <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed">
            {content.company.tagline} Building confidence, progress, and lasting value across
            Nigeria’s construction and infrastructure landscape.
          </p>
        </div>
      </section>

      {/* Company Overview & Who We Are */}
      <section className="py-16 lg:py-24 border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 space-y-6">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#0B4EA2]">Company Overview</p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A192F]">
                  Who We Are
                </h2>
              </div>
              <div className="space-y-4 text-base text-slate-600 leading-relaxed">
                {content.company.overviewParagraphs.map((paragraph, i) => (
                  <p key={i}>{paragraph}</p>
                ))}
                <p>{content.company.whoWeAre}</p>
              </div>
              <div className="pt-2">
                <blockquote className="text-base font-medium text-[#0A192F] italic leading-relaxed">
                  “{content.company.positioningQuote}”
                </blockquote>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-72 sm:h-96 lg:h-full min-h-[340px] rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                <SafeImage
                  src={content.company.aboutImageUrl}
                  alt="Esthman Integrated Services engineering collaboration photograph"
                  loading="eager"
                  className="w-full h-full object-cover"
                  fallbackTitle={content.company.name}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 lg:py-20 bg-[#F4F7FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-3">
            <span className="text-xs font-mono text-[#0284C7]">01</span>
            <h2 className="text-2xl font-bold text-[#0A192F]">Our Mission</h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.company.mission}
            </p>
          </div>
          <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-3">
            <span className="text-xs font-mono text-[#0284C7]">02</span>
            <h2 className="text-2xl font-bold text-[#0A192F]">Our Vision</h2>
            <p className="text-base text-slate-600 leading-relaxed">
              {content.company.vision}
            </p>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-16 lg:py-24 bg-white border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-sm font-medium text-[#0B4EA2]">Principles</p>
            <h2 className="text-3xl font-bold tracking-tight text-[#0A192F]">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {content.company.coreValues.map((value, idx) => (
              <div key={value.id} className="pt-5 border-t border-slate-200 space-y-2.5">
                <span className="text-xs font-mono text-[#0284C7] tabular-nums">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-lg font-semibold text-[#0A192F]">{value.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {value.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Approach, Quality Commitment, Professional Standards */}
      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-10">
            <div className="space-y-3 pt-5 border-t border-slate-200">
              <h2 className="text-xl font-bold text-[#0A192F]">Our Approach</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {content.company.approach}
              </p>
            </div>
            <div className="space-y-3 pt-5 border-t border-slate-200">
              <h2 className="text-xl font-bold text-[#0A192F]">
                Commitment to Quality
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {content.company.qualityCommitment}
              </p>
            </div>
            <div className="space-y-3 pt-5 border-t border-slate-200">
              <h2 className="text-xl font-bold text-[#0A192F]">
                Professional Standards
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {content.company.professionalStandards}
              </p>
            </div>
          </div>

          {/* Careers */}
          <div id="careers" className="pt-10 border-t border-slate-200 space-y-6">
            <div className="max-w-3xl space-y-4">
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#0B4EA2]">People &amp; Culture</p>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0A192F]">
                  Careers
                </h2>
              </div>
              <p className="text-base text-slate-600 leading-relaxed">
                At Esthman, our people are the foundation of our success. We are committed to
                creating a dynamic, performance-driven work environment where talented professionals
                are empowered to grow, contribute meaningfully, and achieve both personal and
                organizational excellence.
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                We foster a culture of collaboration, accountability, and innovation, recognizing
                that strong teamwork is essential to delivering high-quality results and exceeding
                client expectations at every stage of project execution.
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                We continually seek highly skilled, motivated, and passionate individuals who are
                eager to make an impact. In return, we offer a platform for professional
                development, hands-on experience, and the opportunity to work on some of the most
                prestigious and technically challenging construction and infrastructure projects
                across Nigeria.
              </p>
              <p className="text-base text-slate-600 leading-relaxed">
                If you are driven by excellence, thrive in a fast-paced environment, and are ready
                to build a rewarding career, we invite you to be part of the Esthman team.
              </p>
            </div>

            <div className="bg-[#F4F7FA] border border-slate-200 rounded-lg p-6 max-w-3xl space-y-1.5">
              <h3 className="text-lg font-semibold text-[#0A192F]">Join the Team</h3>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Current opportunities will be listed here as positions become available.
              </p>
            </div>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('/contact')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-[#0B4EA2] hover:bg-[#093E82] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                <span>Speak With Our Team</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
