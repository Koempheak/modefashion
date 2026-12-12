import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { EMPTY_FILTERS, SORT_OPTIONS, applyFilters, collectFacets } from '../utils/productFilters';
import Breadcrumbs from './Breadcrumbs';
import EmptyState from './EmptyState';
import { FilterIcon, SearchIcon } from './Icons';
import Pagination from './Pagination';
import ProductGrid from './ProductGrid';
import SafeImage from './SafeImage';
import Sidebar from './Sidebar';

const PAGE_SIZE = 12;
const RANGE_KEYS = {
  under50: 'shop.under50',
  '50-100': 'shop.between50and100',
  '100-200': 'shop.between100and200',
  over200: 'shop.over200',
};

/**
 * Shared catalogue browser used by Shop, Men, Women and Accessories.
 * Filters live in component state, while q/sub/tag/sort come from the URL.
 */
export default function CollectionPage({ category = '', title, subtitle, heroImage }) {
  const { t, pick } = useLanguage();
  const { products, categories } = useProducts();
  const [params] = useSearchParams();

  const query = params.get('q') ?? '';
  const sub = params.get('sub') ?? '';
  const tag = params.get('tag') ?? '';
  const sortParam = params.get('sort') ?? 'newest';

  const [filters, setFilters] = useState({ ...EMPTY_FILTERS });
  const [sort, setSort] = useState(sortParam);
  const [page, setPage] = useState(1);
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  useEffect(() => {
    setFilters({
      ...EMPTY_FILTERS,
      query,
      categories: category ? [category] : [],
      subcategories: sub ? [sub] : [],
      tag,
    });
    setSort(sortParam);
    setPage(1);
  }, [query, sub, tag, sortParam, category]);

  const scoped = useMemo(
    () => (category ? products.filter((product) => product.category === category) : products),
    [products, category],
  );

  const subcategories = useMemo(() => {
    const source = category ? categories.filter((item) => item.slug === category) : categories;
    return source.flatMap((item) => item.children ?? []);
  }, [categories, category]);

  const facets = useMemo(() => collectFacets(scoped), [scoped]);
  const results = useMemo(() => applyFilters(scoped, filters, sort), [scoped, filters, sort]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const safePage = Math.min(page, pageCount);
  const visible = results.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const updateFilters = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ ...EMPTY_FILTERS, categories: category ? [category] : [] });
    setPage(1);
  };

  const activeChips = [
    ...(filters.query ? [{ key: 'query', label: `“${filters.query}”`, patch: { query: '' } }] : []),
    ...filters.subcategories.map((slug) => {
      const match = subcategories.find((item) => item.slug === slug);
      return {
        key: `sub-${slug}`,
        label: match ? pick(match, 'name') : slug,
        patch: { subcategories: filters.subcategories.filter((item) => item !== slug) },
      };
    }),
    ...filters.sizes.map((size) => ({
      key: `size-${size}`,
      label: size,
      patch: { sizes: filters.sizes.filter((item) => item !== size) },
    })),
    ...filters.colors.map((color) => ({
      key: `color-${color}`,
      label: color,
      patch: { colors: filters.colors.filter((item) => item !== color) },
    })),
    ...filters.priceRanges.map((range) => ({
      key: `price-${range}`,
      label: t(RANGE_KEYS[range] ?? 'shop.price'),
      patch: { priceRanges: filters.priceRanges.filter((item) => item !== range) },
    })),
    ...(filters.inStockOnly ? [{ key: 'stock', label: t('shop.inStockOnly'), patch: { inStockOnly: false } }] : []),
    ...(filters.onSaleOnly ? [{ key: 'sale', label: t('shop.onSaleOnly'), patch: { onSaleOnly: false } }] : []),
  ];

  return (
    <div className="pb-16">
      {heroImage ? (
        <section className="relative isolate overflow-hidden">
          <SafeImage
            src={heroImage}
            alt={title}
            wrapperClassName="absolute inset-0"
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/40 to-transparent" />
          <div className="container-x relative flex min-h-[240px] flex-col justify-center py-14 text-cream sm:min-h-[300px]">
            <p className="text-[11px] tracking-wide text-cream/60">
              <a href="/" className="transition-colors duration-200 hover:text-cream">
                {t('nav.home')}
              </a>
              <span className="mx-2">/</span>
              <span className="text-cream">{title}</span>
            </p>
            <h1 className="mt-5 font-display text-3xl leading-tight sm:text-4xl lg:text-5xl">{title}</h1>
            {subtitle && <p className="mt-3 max-w-xl text-sm leading-relaxed text-cream/75">{subtitle}</p>}
          </div>
        </section>
      ) : (
        <section className="border-b border-ink/10 bg-cream-dark/40 py-10 sm:py-14">
          <div className="container-x">
            <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: title }]} />
            <h1 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">{title}</h1>
            {subtitle && <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted">{subtitle}</p>}
          </div>
        </section>
      )}

      <div className="container-x mt-8 flex gap-10">
        <Sidebar
          filters={filters}
          onChange={updateFilters}
          categories={categories}
          subcategories={subcategories}
          facets={facets}
          onClear={clearFilters}
          showCategories={!category}
          isOpen={isFilterOpen}
          onClose={() => setIsFilterOpen(false)}
        />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 pb-4">
            <p className="text-[11px] tracking-wide text-ink-muted">
              {filters.query ? `${t('shop.searchingFor')} “${filters.query}” — ` : ''}
              {results.length} {t('shop.results')}
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsFilterOpen(true)}
                className="inline-flex items-center gap-2 border border-ink/20 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 hover:border-ink lg:hidden"
              >
                <FilterIcon className="h-3.5 w-3.5" />
                {t('shop.filters')}
              </button>

              <label className="flex items-center gap-2 text-[10px] uppercase tracking-widest2 text-ink-muted">
                <span className="hidden sm:inline">{t('shop.sort')}</span>
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                  className="border border-ink/20 bg-white px-3 py-2 text-[11px] normal-case tracking-normal text-ink focus:border-ink focus:outline-none"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.id} value={option.id}>
                      {t(option.key)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          {activeChips.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {activeChips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  onClick={() => updateFilters(chip.patch)}
                  className="inline-flex items-center gap-1.5 border border-ink/20 bg-white px-2.5 py-1 text-[10px] uppercase tracking-widest text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink"
                >
                  {chip.label}
                  <span aria-hidden="true">×</span>
                </button>
              ))}
              <button
                type="button"
                onClick={clearFilters}
                className="ml-1 text-[10px] uppercase tracking-widest text-bronze underline underline-offset-4"
              >
                {t('shop.clearFilters')}
              </button>
            </div>
          )}

          <ProductGrid
            products={visible}
            className="mt-8"
            eager
            emptyState={
              <EmptyState
                className="mt-8"
                icon={SearchIcon}
                title={t('shop.noResultsTitle')}
                text={t('shop.noResultsText')}
                actionLabel={t('shop.clearFilters')}
                onAction={clearFilters}
              />
            }
          />

          <Pagination page={safePage} pageCount={pageCount} onChange={setPage} className="mt-14" />
        </div>
      </div>
    </div>
  );
}

