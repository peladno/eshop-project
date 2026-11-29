interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = '' }: BrandLogoProps) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
    >
      <span className="inline-flex h-7 w-7 items-center justify-center rounded-[5px] bg-ink text-canvas">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
        >
          <rect x="2" y="2" width="3.5" height="12" fill="currentColor" />
          <path
            d="M7.2 8L12.8 2H9.2L6.2 5.4V10.6L9.2 14H12.8L7.2 8Z"
            fill="currentColor"
          />
          <circle cx="12.5" cy="8" r="1.6" className="fill-accent" />
        </svg>
      </span>
      <span className="font-display text-lg font-bold tracking-[-0.03em] text-ink">
        KOVA
      </span>
    </span>
  );
}

export default BrandLogo;
