interface BrandLogoProps {
  variant?: 'light' | 'dark';
  compact?: boolean;
}

export function BrandLogo({ variant = 'light', compact = false }: BrandLogoProps) {
  if (variant === 'dark') {
    return (
      <span className="inline-flex items-center rounded-md bg-white px-3 py-1.5 shadow-sm shrink-0">
        <img
          src="/assets/aistudio/Esthman_Logo_1c1130f4.png"
          alt="Esthman Integrated Services"
          className={`${compact ? 'h-9' : 'h-11'} w-auto object-contain select-none`}
        />
      </span>
    );
  }

  return (
    <span className="inline-flex items-center shrink-0">
      <img
        src="/assets/aistudio/Esthman_Logo_1c1130f4.png"
        alt="Esthman Integrated Services"
        className={`${compact ? 'h-12 sm:h-14' : 'h-14 md:h-[76px] lg:h-[88px]'} w-auto max-w-[230px] sm:max-w-[260px] lg:max-w-[310px] object-contain select-none`}
      />
    </span>
  );
}
