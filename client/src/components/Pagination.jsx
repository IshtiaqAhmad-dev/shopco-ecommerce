import { ChevronLeft, ChevronRight } from 'lucide-react';

const pageWindow = (current, total) => {
  const span = 1;
  const pages = new Set([1, total, current]);
  for (let i = current - span; i <= current + span; i++) {
    if (i > 1 && i < total) pages.add(i);
  }
  return Array.from(pages).sort((a, b) => a - b);
};

const Pagination = ({ page, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;
  const pages = pageWindow(page, totalPages);

  return (
    <nav className="flex items-center justify-center gap-2 pt-4" aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-line disabled:opacity-30"
        aria-label="Previous page"
      >
        <ChevronLeft size={18} />
      </button>

      {pages.map((p, i) => {
        const prev = pages[i - 1];
        const showEllipsis = prev != null && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-2">
            {showEllipsis && <span className="px-1 text-ink/40">…</span>}
            <button
              type="button"
              onClick={() => onPageChange(p)}
              aria-current={p === page ? 'page' : undefined}
              className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium ${
                p === page ? 'bg-ink text-paper' : 'border border-line text-ink hover:bg-cloud'
              }`}
            >
              {p}
            </button>
          </span>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-line disabled:opacity-30"
        aria-label="Next page"
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
};

export default Pagination;
