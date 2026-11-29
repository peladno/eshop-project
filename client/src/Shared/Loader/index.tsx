interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
}

const spinnerDimension: Record<NonNullable<SpinnerProps['size']>, string> = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
};

/**
 * Custom precision ring spinner.
 * Animates a wrapper `<div>` rather than `<svg>` directly per Vercel
 * `rendering-animate-svg-wrapper` performance rule.
 */
export function Spinner({ size = 'md', label = 'Loading' }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className="inline-flex items-center justify-center"
    >
      <span className={`inline-block animate-spin ${spinnerDimension[size]}`}>
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-full w-full"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9.5"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="2.5"
          />
          <path
            d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </span>
    </span>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading catalog items"
      className="grid grid-cols-1 border-t border-l border-hairline sm:grid-cols-2 lg:grid-cols-4"
    >
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="flex flex-col border-r border-b border-hairline bg-surface p-4"
        >
          <div className="skeleton-shimmer aspect-[4/5] w-full rounded-sm" />
          <div className="mt-4 flex flex-col gap-2">
            <div className="skeleton-shimmer h-3 w-20 rounded-xs" />
            <div className="skeleton-shimmer h-4 w-3/4 rounded-xs" />
            <div className="skeleton-shimmer mt-1 h-4 w-16 rounded-xs" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading product details"
      className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:gap-12"
    >
      <div className="lg:col-span-7">
        <div className="skeleton-shimmer aspect-[4/4] w-full rounded-md border border-hairline" />
      </div>
      <div className="flex flex-col justify-center gap-5 lg:col-span-5">
        <div className="skeleton-shimmer h-3.5 w-24 rounded-xs" />
        <div className="skeleton-shimmer h-9 w-4/5 rounded-xs" />
        <div className="skeleton-shimmer h-7 w-28 rounded-xs" />
        <div className="space-y-2 pt-2">
          <div className="skeleton-shimmer h-4 w-full rounded-xs" />
          <div className="skeleton-shimmer h-4 w-5/6 rounded-xs" />
          <div className="skeleton-shimmer h-4 w-2/3 rounded-xs" />
        </div>
        <div className="skeleton-shimmer mt-4 h-11 w-full rounded-md" />
      </div>
    </div>
  );
}

export function OrdersSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div aria-busy="true" className="space-y-4">
      {Array.from({ length: count }, (_, idx) => (
        <div
          key={idx}
          className="rounded-md border border-hairline bg-surface p-6"
        >
          <div className="flex items-center justify-between border-b border-hairline pb-4">
            <div className="skeleton-shimmer h-4 w-44 rounded-xs" />
            <div className="skeleton-shimmer h-4 w-24 rounded-xs" />
          </div>
          <div className="mt-4 space-y-2.5">
            <div className="skeleton-shimmer h-3.5 w-3/5 rounded-xs" />
            <div className="skeleton-shimmer h-3.5 w-2/5 rounded-xs" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function Loader({ message = 'Loading view...' }: { message?: string }) {
  return (
    <div className="flex min-h-[45vh] flex-col items-center justify-center gap-3 text-muted">
      <Spinner size="lg" label={message} />
      <p className="text-sm">{message}</p>
    </div>
  );
}

export default Loader;
