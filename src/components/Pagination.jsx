import { useLanguage } from '../hooks/useLanguage';
import { ChevronLeftIcon, ChevronRightIcon } from './Icons';

/** Numeric pagination with a compact window of page buttons. */
export default function Pagination({ page = 1, pageCount = 1, onChange, className = '' }) {
  const { t } = useLanguage();
  if (pageCount <= 1) return null;

  const pages = [];
  const start = Math.max(1, Math.min(page - 1, pageCount - 2));
  for (let index = start; index < start + 3 && index <= pageCount; index += 1) pages.push(index);

  return (
    <nav className={`flex items-center justify-between gap-4 ${className}`} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange?.(page - 1)}
        disabled={page <= 1}
        className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream disabled:opacity-30 disabled:hover:border-ink/20 disabled:hover:bg-transparent disabled:hover:text-ink"
      >
        <ChevronLeftIcon className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t('common.previous')}</span>
      </button>

      <div className="flex items-center gap-1">
        {pages[0] > 1 && <span className="px-1 text-xs text-ink-muted">1 …</span>}
        {pages.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onChange?.(item)}
            aria-current={item === page ? 'page' : undefined}
            className={`h-9 w-9 text-xs font-medium transition-colors duration-200 ${
              item === page ? 'bg-ink text-cream' : 'border border-ink/15 text-ink-soft hover:border-ink'
            }`}
          >
            {item}
          </button>
        ))}
        {pages[pages.length - 1] < pageCount && <span className="px-1 text-xs text-ink-muted">… {pageCount}</span>}
      </div>

      <button
        type="button"
        onClick={() => onChange?.(page + 1)}
        disabled={page >= pageCount}
        className="inline-flex items-center gap-2 border border-ink/20 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-cream disabled:opacity-30 disabled:hover:border-ink/20 disabled:hover:bg-transparent disabled:hover:text-ink"
      >
        <span className="hidden sm:inline">{t('common.next')}</span>
        <ChevronRightIcon className="h-3.5 w-3.5" />
      </button>
    </nav>
  );
}
