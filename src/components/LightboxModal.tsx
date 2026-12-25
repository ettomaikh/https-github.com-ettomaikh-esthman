import { useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { SafeImage } from './SafeImage';

interface LightboxModalProps {
  images: string[];
  currentIndex: number;
  title: string;
  subtitle?: string;
  hideTitle?: boolean;
  onClose: () => void;
  onSelectIndex: (idx: number) => void;
}

export function LightboxModal({
  images,
  currentIndex,
  title,
  subtitle,
  hideTitle = false,
  onClose,
  onSelectIndex,
}: LightboxModalProps) {
  const hasMultiple = images.length > 1;
  const activeUrl = images[currentIndex] || images[0] || '';

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (hasMultiple && e.key === 'ArrowRight') {
        onSelectIndex((currentIndex + 1) % images.length);
      } else if (hasMultiple && e.key === 'ArrowLeft') {
        onSelectIndex((currentIndex - 1 + images.length) % images.length);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, hasMultiple, images.length, onClose, onSelectIndex]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={hideTitle ? 'Project photo viewer' : `Project gallery: ${title}`}
      className="fixed inset-0 z-50 bg-[#061121]/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          {!hideTitle ? (
            <>
              <h3 className="text-base sm:text-lg font-semibold truncate">{title}</h3>
              {subtitle ? (
                <p className="text-xs sm:text-sm text-slate-300 truncate">{subtitle}</p>
              ) : null}
            </>
          ) : null}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="w-10 h-10 rounded-md border border-white/20 text-white hover:bg-white/10 inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image */}
      <div
        className="relative max-w-6xl w-full mx-auto flex-1 flex items-center justify-center py-6 min-h-0"
        onClick={(e) => e.stopPropagation()}
      >
        {hasMultiple ? (
          <button
            type="button"
            onClick={() => onSelectIndex((currentIndex - 1 + images.length) % images.length)}
            aria-label="Previous image"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/20 bg-[#0A192F]/80 text-white hover:bg-[#0B4EA2] transition-colors mr-4 shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        ) : null}

        <div className="relative max-h-[70vh] w-full flex items-center justify-center">
          <SafeImage
            src={activeUrl}
            alt={`${title} view ${currentIndex + 1}`}
            loading="eager"
            className="max-h-[70vh] w-auto max-w-full object-contain rounded-md shadow-2xl"
            fallbackTitle={title}
          />
        </div>

        {hasMultiple ? (
          <button
            type="button"
            onClick={() => onSelectIndex((currentIndex + 1) % images.length)}
            aria-label="Next image"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-md border border-white/20 bg-[#0A192F]/80 text-white hover:bg-[#0B4EA2] transition-colors ml-4 shrink-0 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        ) : null}
      </div>

      {/* Footer Controls */}
      <div
        className="max-w-6xl w-full mx-auto flex items-center justify-between gap-4 text-xs text-slate-300"
        onClick={(e) => e.stopPropagation()}
      >
        <span className="font-mono tabular-nums">
          {currentIndex + 1} / {images.length}
        </span>
        {hasMultiple ? (
          <div className="flex sm:hidden items-center gap-2">
            <button
              type="button"
              onClick={() => onSelectIndex((currentIndex - 1 + images.length) % images.length)}
              className="px-3 py-1.5 rounded border border-white/20 text-white"
            >
              Prev
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex((currentIndex + 1) % images.length)}
              className="px-3 py-1.5 rounded border border-white/20 text-white"
            >
              Next
            </button>
          </div>
        ) : null}
        <span className="hidden sm:inline">Use arrow keys to navigate · Esc to close</span>
      </div>
    </div>
  );
}
