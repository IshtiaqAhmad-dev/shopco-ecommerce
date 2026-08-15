export const Spinner = ({ label = 'Loading' }) => (
  <div className="flex items-center justify-center py-16" role="status" aria-live="polite">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-line border-t-ink" />
    <span className="sr-only">{label}</span>
  </div>
);

export const ProductGridSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="animate-pulse">
        <div className="aspect-[4/5] w-full rounded-xl2 bg-cloud" />
        <div className="mt-3 h-4 w-3/4 rounded bg-cloud" />
        <div className="mt-2 h-4 w-1/3 rounded bg-cloud" />
      </div>
    ))}
  </div>
);

export default Spinner;
