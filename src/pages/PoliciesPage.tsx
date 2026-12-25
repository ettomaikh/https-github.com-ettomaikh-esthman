import { useState } from 'react';
import { Download, FileText, Info, Printer } from 'lucide-react';
import type { PolicyItem, SiteContent } from '../types/site';

interface PoliciesPageProps {
  content: SiteContent;
}

export function PoliciesPage({ content }: PoliciesPageProps) {
  const [activeId, setActiveId] = useState<string>(content.policies[0]?.id || '');

  const activePolicy: PolicyItem | undefined =
    content.policies.find((p) => p.id === activeId) || content.policies[0];

  const handleDownloadPolicy = (policy: PolicyItem) => {
    const lines = [
      `${content.company.name.toUpperCase()}`,
      `${content.company.domain}`,
      `----------------------------------------`,
      policy.title,
      `Status / Updated: ${policy.lastUpdated}`,
      '',
      policy.summary,
      '',
      ...policy.sections.flatMap((s) => [s.heading, s.body, '']),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${policy.id}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="relative bg-[#061121] text-white overflow-hidden min-h-[260px] lg:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/assets/optimized/hero-policies.webp"
            alt="Esthman Integrated Services corporate security and HSSE policies"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061121]/88 via-[#0A192F]/68 to-transparent"
          />
        </div>
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-4">
          <p className="text-sm font-medium text-cyan-300">Corporate Governance</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl leading-[1.1]">
            Company Policies
          </h1>
          <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed">
            Our policy framework establishes the principles, standards, and procedures that govern
            the Company’s operations.
          </p>
        </div>
      </section>

      <section className="py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Document Selector Sidebar */}
            <aside className="lg:col-span-4 space-y-2">
              <h2 className="text-xs font-semibold text-slate-500 px-3 pb-2">
                Policy Documents
              </h2>
              <nav aria-label="Policy documents" className="space-y-1">
                {content.policies.map((policy) => {
                  const selected = policy.id === activePolicy?.id;
                  return (
                    <button
                      key={policy.id}
                      type="button"
                      onClick={() => setActiveId(policy.id)}
                      className={`w-full text-left px-4 py-3.5 rounded-md border transition-colors cursor-pointer flex items-start gap-3 ${
                        selected
                          ? 'bg-[#F4F7FA] border-[#0B4EA2]/40 text-[#0A192F]'
                          : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <FileText
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          selected ? 'text-[#0B4EA2]' : 'text-slate-400'
                        }`}
                      />
                      <span className="space-y-1 min-w-0">
                        <span className="block text-sm font-semibold leading-snug">
                          {policy.title}
                        </span>
                        <span className="block text-xs text-slate-500">
                          {policy.lastUpdated}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </nav>
            </aside>

            {/* Policy Document Body */}
            <div className="lg:col-span-8">
              {activePolicy ? (
                <article className="border border-slate-200 rounded-lg bg-white p-6 sm:p-10 space-y-8">
                  <header className="pb-6 border-b border-slate-200 space-y-4">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{content.company.name}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activePolicy.lastUpdated}</span>
                      {activePolicy.isDraftPlaceholder ? (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0B4EA2] font-medium">Draft Framework</span>
                        </>
                      ) : null}
                    </div>

                    <h2 className="text-2xl sm:text-3xl font-bold text-[#0A192F] leading-tight">
                      {activePolicy.title}
                    </h2>
                    <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                      {activePolicy.summary}
                    </p>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadPolicy(activePolicy)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-[#0A192F] transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>Download Document</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-slate-300 bg-white hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 transition-colors cursor-pointer"
                      >
                        <Printer className="w-4 h-4" />
                        <span>Print</span>
                      </button>
                    </div>
                  </header>

                  {activePolicy.isDraftPlaceholder ? (
                    <div className="bg-[#F4F7FA] border border-slate-200 rounded-md p-4 flex items-start gap-3">
                      <Info className="w-4 h-4 text-[#0B4EA2] shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        This section holds a structured placeholder awaiting official text from
                        Esthman Integrated Services. Replace it via the Admin Console with your
                        approved legal or corporate policy wording.
                      </p>
                    </div>
                  ) : null}

                  <div className="space-y-7">
                    {activePolicy.sections.map((section) => (
                      <section key={section.heading} className="space-y-2.5">
                        <h3 className="text-lg font-semibold text-[#0A192F]">
                          {section.heading}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[74ch] whitespace-pre-line">
                          {section.body}
                        </p>
                      </section>
                    ))}
                  </div>
                </article>
              ) : null}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
