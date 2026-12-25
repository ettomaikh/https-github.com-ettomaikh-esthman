import { useEffect, useMemo, useRef, useState } from 'react';
import type { PageRoute, SiteContent } from '../types/site';
import { PROJECT_GALLERY_IMAGES, type GalleryImageItem } from '../data/projectGallery';
import { LightboxModal } from '../components/LightboxModal';

interface ProjectsPageProps {
  content: SiteContent;
  onNavigate: (route: PageRoute, servicePreset?: string) => void;
}

interface PlacedImage {
  item: GalleryImageItem;
  index: number;
  width: number;
  height: number;
}

interface GalleryRow {
  height: number;
  items: PlacedImage[];
}

function buildJustifiedRows(
  images: GalleryImageItem[],
  containerWidth: number
): { rows: GalleryRow[]; gap: number } {
  const safeWidth = Math.max(containerWidth, 280);
  const gap = safeWidth < 640 ? 10 : safeWidth < 1024 ? 14 : 16;
  const targetHeight = safeWidth < 640 ? 190 : safeWidth < 1024 ? 230 : 255;

  const rows: GalleryRow[] = [];
  let current: { item: GalleryImageItem; index: number; ratio: number }[] = [];
  let aspectSum = 0;

  const flushRow = (isLast: boolean) => {
    if (current.length === 0) return;
    const totalGap = gap * (current.length - 1);
    const availableWidth = Math.max(safeWidth - totalGap, 1);
    const idealRowHeight = availableWidth / aspectSum;

    const rowHeight = isLast
      ? Math.min(idealRowHeight, targetHeight * 1.12)
      : idealRowHeight;

    const roundedHeight = Math.round(rowHeight);
    let usedWidth = 0;
    const placed: PlacedImage[] = current.map((entry, idx) => {
      const isFinalInFullRow = !isLast && idx === current.length - 1;
      const w = isFinalInFullRow
        ? Math.max(Math.round(availableWidth - usedWidth), 1)
        : Math.round(entry.ratio * roundedHeight);
      usedWidth += w;
      return {
        item: entry.item,
        index: entry.index,
        width: w,
        height: roundedHeight,
      };
    });

    rows.push({ height: roundedHeight, items: placed });
    current = [];
    aspectSum = 0;
  };

  images.forEach((item, index) => {
    const ratio = item.height > 0 ? item.width / item.height : 1.33;
    const candidateAspect = aspectSum + ratio;
    const candidateTotalGap = gap * current.length;
    const candidateHeight = (safeWidth - candidateTotalGap) / candidateAspect;

    if (current.length > 0) {
      const currentHeight = (safeWidth - gap * (current.length - 1)) / aspectSum;
      const candidateWidth = candidateAspect * targetHeight + candidateTotalGap;

      if (candidateWidth > safeWidth) {
        const currentDiff = Math.abs(currentHeight - targetHeight);
        const candidateDiff = Math.abs(candidateHeight - targetHeight);
        if (currentDiff <= candidateDiff) {
          flushRow(false);
        }
      }
    }

    current.push({ item, index, ratio });
    aspectSum += ratio;

    const rowTotalGap = gap * (current.length - 1);
    if (aspectSum * targetHeight + rowTotalGap >= safeWidth) {
      flushRow(false);
    }
  });

  if (current.length > 0) {
    flushRow(true);
  }

  return { rows, gap };
}

export function ProjectsPage(_props: ProjectsPageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(1216);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const next = Math.floor(el.clientWidth);
      if (next > 0) setContainerWidth(next);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const { rows, gap } = useMemo(
    () => buildJustifiedRows(PROJECT_GALLERY_IMAGES, containerWidth),
    [containerWidth]
  );

  const lightboxUrls = useMemo(
    () => PROJECT_GALLERY_IMAGES.map((img) => img.src),
    []
  );

  return (
    <div className="bg-white">
      {/* Header */}
      <section className="relative bg-[#061121] text-white overflow-hidden min-h-[260px] lg:min-h-[320px] flex items-center">
        <div className="absolute inset-0">
          <img
            src="/assets/optimized/hero-projects.webp"
            alt="Esthman Integrated Services project site gallery"
            loading="eager"
            decoding="sync"
            fetchPriority="high"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#061121]/90 via-[#0A192F]/72 to-[#0A192F]/15"
          />
        </div>
        <div className="relative z-10 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 space-y-4">
          <p className="text-sm font-medium text-cyan-300">Projects Portfolio</p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight max-w-2xl leading-[1.1]">
            Structured portfolio gallery built for real project records.
          </h1>
          <p className="text-base sm:text-lg text-slate-100 max-w-xl leading-relaxed">
            Explore categories spanning building construction, civil engineering, and project
            management with interactive photo viewing.
          </p>
        </div>
      </section>

      {/* Unlabeled Justified Photo Gallery */}
      <section className="py-12 sm:py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            ref={containerRef}
            className="flex flex-col"
            style={{ gap: `${gap}px` }}
            aria-label="Project photo gallery"
          >
            {rows.map((row, rowIdx) => (
              <div
                key={rowIdx}
                className="flex items-stretch justify-start"
                style={{ gap: `${gap}px`, height: `${row.height}px` }}
              >
                {row.items.map((placed) => (
                  <button
                    key={placed.item.src}
                    type="button"
                    onClick={() => setLightboxIndex(placed.index)}
                    aria-label={`View photo ${placed.index + 1}`}
                    style={{
                      width: `${placed.width}px`,
                      height: `${placed.height}px`,
                    }}
                    className="group relative shrink-0 overflow-hidden rounded-md bg-slate-100 ring-1 ring-slate-200/80 transition-shadow duration-300 hover:shadow-lg hover:ring-[#0B4EA2]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2] cursor-zoom-in"
                  >
                    <img
                      src={placed.item.src}
                      alt={`Esthman Integrated Services project photo ${placed.index + 1}`}
                      width={placed.item.width}
                      height={placed.item.height}
                      loading={placed.index < 8 ? 'eager' : 'lazy'}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Fullscreen Lightbox */}
      {lightboxIndex !== null ? (
        <LightboxModal
          images={lightboxUrls}
          currentIndex={lightboxIndex}
          title={`Esthman Integrated Services photo ${lightboxIndex + 1}`}
          hideTitle
          onClose={() => setLightboxIndex(null)}
          onSelectIndex={setLightboxIndex}
        />
      ) : null}
    </div>
  );
}
