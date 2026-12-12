import { useMemo } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { PRICE_RANGES } from '../utils/productFilters';
import { ChevronDownIcon } from './Icons';

function CheckRow({ checked, onChange, label, swatch, count }) {
  return (
    <label className="group flex cursor-pointer items-center gap-2.5 py-1.5 text-[12px] text-ink-soft transition-colors duration-150 hover:text-ink">
      <span className="relative flex h-4 w-4 shrink-0 items-center justify-center border border-ink/25 bg-white transition-colors duration-150 group-hover:border-ink">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer absolute inset-0 z-10 cursor-pointer opacity-0"
        />
        <span className="pointer-events-none absolute inset-0 hidden place-items-center bg-ink peer-checked:grid">
          <svg viewBox="0 0 24 24" className="h-3 w-3 text-cream" fill="none" stroke="currentColor" strokeWidth="3">
            <path d="m5 12.5 4.5 4.5L19 7" />
          </svg>
        </span>
      </span>
      {swatch && <span className="h-3.5 w-3.5 rounded-full border border-ink/20" style={{ backgroundColor: swatch }} />}
      <span className="flex-1">{label}</span>
      {typeof count === 'number' && <span className="text-[10px] text-ink-muted">{count}</span>}
    </label>
  );
}

function Section({ title, children }) {
  return (
    <div className="border-b border-ink/10 py-5 first:pt-0">
      <h3 className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-widest2 text-ink">
        {title}
        <ChevronDownIcon className="h-3.5 w-3.5 text-ink-muted" />
      </h3>
      <div>{children}</div>
    </div>
  );
}

/**
 * Filter panel used by the Shop / collection pages.
 * Rendered inline on desktop and inside a drawer on mobile.
 */
export default function Sidebar({
  filters,
  onChange,
  categories = [],
  subcategories = [],
  facets = { sizes: [], colors: [] },
  onClear,
  showCategories = true,
  isOpen = false,
  onClose,
  className = '',
}) {
  const { t, pick, lang } = useLanguage();

  const activeCount = useMemo(() => {
    const base =
      filters.categories.length +
      filters.subcategories.length +
      filters.sizes.length +
      filters.colors.length +
      filters.priceRanges.length;
    return base + (filters.inStockOnly ? 1 : 0) + (filters.onSaleOnly ? 1 : 0);
  }, [filters]);

  const toggleInArray = (list, value) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

  const body = (
    <div className="text-ink">
      <div className="mb-3 flex items-center justify-between">
        <p className="text-[10px] font-semibold uppercase tracking-widest2">
          {t('shop.filters')}
          {activeCount > 0 && <span className="ml-1.5 text-bronze">({activeCount})</span>}
        </p>
        <button
          type="button"
          onClick={onClear}
          className="text-[10px] uppercase tracking-widest text-ink-muted underline-offset-4 transition-colors duration-200 hover:text-ink hover:underline"
        >
          {t('shop.clearFilters')}
        </button>
      </div>

      {showCategories && categories.length > 0 && (
        <Section title={t('shop.category')}>
          {categories.map((category) => (
            <CheckRow
              key={category.slug}
              label={pick(category, 'name')}
              checked={filters.categories.includes(category.slug)}
              onChange={() => onChange({ categories: toggleInArray(filters.categories, category.slug) })}
            />
          ))}
        </Section>
      )}

      {subcategories.length > 0 && (
        <Section title={t('shop.subcategory')}>
          {subcategories.map((sub) => (
            <CheckRow
              key={sub.slug}
              label={sub[`name_${lang}`] ?? sub.name_en ?? sub.slug}
              checked={filters.subcategories.includes(sub.slug)}
              onChange={() => onChange({ subcategories: toggleInArray(filters.subcategories, sub.slug) })}
            />
          ))}
        </Section>
      )}

      <Section title={t('shop.price')}>
        {PRICE_RANGES.map((range) => (
          <CheckRow
            key={range.id}
            label={t(range.key)}
            checked={filters.priceRanges.includes(range.id)}
            onChange={() => onChange({ priceRanges: toggleInArray(filters.priceRanges, range.id) })}
          />
        ))}
      </Section>

      {facets.sizes.length > 0 && (
        <Section title={t('shop.size')}>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {facets.sizes.map((size) => {
              const active = filters.sizes.includes(size);
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => onChange({ sizes: toggleInArray(filters.sizes, size) })}
                  aria-pressed={active}
                  className={`min-w-[38px] border px-2.5 py-1.5 text-[11px] transition-colors duration-200 ${
                    active ? 'border-ink bg-ink text-cream' : 'border-ink/20 text-ink-soft hover:border-ink hover:text-ink'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title={t('shop.colour')}>
          {facets.colors.map((color) => (
            <CheckRow
              key={color.name_en}
              label={pick(color, 'name')}
              swatch={color.hex}
              checked={filters.colors.includes(color.name_en)}
              onChange={() => onChange({ colors: toggleInArray(filters.colors, color.name_en) })}
            />
          ))}
        </Section>
      )}

      <div className="py-5">
        <h3 className="mb-2 text-[10px] font-semibold uppercase tracking-widest2 text-ink">{t('shop.filters')}</h3>
        <CheckRow
          label={t('shop.inStockOnly')}
          checked={filters.inStockOnly}
          onChange={() => onChange({ inStockOnly: !filters.inStockOnly })}
        />
        <CheckRow
          label={t('shop.onSaleOnly')}
          checked={filters.onSaleOnly}
          onChange={() => onChange({ onSaleOnly: !filters.onSaleOnly })}
        />
      </div>
    </div>
  );

  return (
    <>
      <aside className={`hidden w-60 shrink-0 lg:block ${className}`}>{body}</aside>

      {isOpen && (
        <div className="fixed inset-0 z-[105] lg:hidden" role="dialog" aria-modal="true" aria-label={t('shop.filters')}>
          <button type="button" aria-label={t('common.close')} onClick={onClose} className="absolute inset-0 bg-ink/40" />
          <div className="absolute inset-y-0 left-0 flex w-[85%] max-w-sm flex-col bg-cream animate-slide-in-left">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <span className="text-[11px] font-semibold uppercase tracking-widest2">{t('shop.filters')}</span>
              <button type="button" onClick={onClose} className="text-[10px] uppercase tracking-widest2 text-ink-muted hover:text-ink">
                {t('common.close')}
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-5 py-5">{body}</div>
            <div className="border-t border-ink/10 p-4">
              <button type="button" onClick={onClose} className="btn-dark w-full">
                {t('common.apply')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
