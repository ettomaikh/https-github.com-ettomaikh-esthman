import { useState } from 'react';
import { Building2 } from 'lucide-react';
import { safeImageSrc } from '../utils/whatsapp';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  loading = 'lazy',
  fetchPriority,
  fallbackTitle,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = safeImageSrc(src);

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0A192F] via-[#0B4EA2] to-[#0284C7] text-white/90 p-6 text-center ${className}`}
      >
        <Building2 className="w-8 h-8 mb-2 text-cyan-300" strokeWidth={1.5} />
        {fallbackTitle ? (
          <span className="text-xs font-medium tracking-wide text-white/90 max-w-[200px]">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding={fetchPriority === 'high' ? 'sync' : 'async'}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
