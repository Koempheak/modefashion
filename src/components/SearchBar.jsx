import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { formatPrice, getUnitPrice } from '../utils/formatPrice';
import { SearchIcon } from './Icons';
import SafeImage from './SafeImage';

/**
 * Product search with live suggestions.
 * Submitting navigates to /shop?q=…
 */
export default function SearchBar({
  variant = 'header',
  autoFocus = false,
  onClose,
  initialValue = '',
  placeholder,
  className = '',
}) {
  const { t, pick } = useLanguage();
  const { products } = useProducts();
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (autoFocus && inputRef.current) inputRef.current.focus();
  }, [autoFocus]);

  useEffect(() => {
    const handleClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const term = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (term.length < 2) return [];
    return products
      .filter((product) =>
        [product.name_en, product.name_km, product.brand, product.category, product.subcategory]
          .join(' ')
          .toLowerCase()
          .includes(term),
      )
      .slice(0, 5);
  }, [products, term]);

  const submit = (value) => {
    const next = String(value ?? query).trim();
    if (!next) return;
    navigate(`/shop?q=${encodeURIComponent(next)}`);
    setIsOpen(false);
    onClose?.();
  };

  const popular = ['dress', 'shirt', 'sneakers', 'bag', 'watch'];

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={`flex items-center gap-2 border bg-white px-4 transition-colors duration-200 focus-within:border-ink ${
          variant === 'header' ? 'border-ink/20' : 'border-ink/25'
        }`}
      >
        <SearchIcon className="h-4 w-4 shrink-0 text-ink-muted" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsOpen(false);
              onClose?.();
            }
          }}
          placeholder={placeholder ?? t('nav.searchPlaceholder')}
          aria-label={t('common.search')}
          className="w-full bg-transparent py-3 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
        />
        <button
          type="submit"
          className="shrink-0 text-[10px] font-semibold uppercase tracking-widest2 text-ink transition-colors duration-200 hover:text-bronze"
        >
          {t('common.search')}
        </button>
      </form>

      {isOpen && term.length >= 1 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 max-h-[70vh] overflow-y-auto border border-ink/10 bg-cream shadow-soft">
          {suggestions.length === 0 ? (
            <p className="px-5 py-6 text-xs text-ink-muted">{t('nav.searchNoResults')}</p>
          ) : (
            <ul className="divide-y divide-ink/5">
              {suggestions.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      navigate(`/product/${product.id}`);
                      setIsOpen(false);
                      onClose?.();
                    }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-150 hover:bg-sand/60"
                  >
                    <SafeImage
                      src={product.images?.[0]}
                      alt=""
                      wrapperClassName="relative h-14 w-11 shrink-0"
                      className="h-full w-full object-cover"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-medium text-ink">{pick(product, 'name')}</span>
                      <span className="block text-[10px] uppercase tracking-widest text-ink-muted">{product.brand}</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-ink">{formatPrice(getUnitPrice(product))}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <button
            type="button"
            onClick={() => submit()}
            className="w-full border-t border-ink/10 bg-white px-4 py-3 text-[10px] font-semibold uppercase tracking-widest2 text-ink transition-colors duration-200 hover:bg-sand/50"
          >
            {t('common.search')} “{query.trim()}”
          </button>
        </div>
      )}

      {isOpen && term.length === 0 && (
        <div className="absolute inset-x-0 top-full z-50 mt-1 border border-ink/10 bg-cream px-5 py-4 shadow-soft">
          <p className="eyebrow mb-2 text-ink-muted">{t('nav.searchPopular')}</p>
          <div className="flex flex-wrap gap-2">
            {popular.map((word) => (
              <button
                key={word}
                type="button"
                onClick={() => {
                  setQuery(word);
                  submit(word);
                }}
                className="border border-ink/15 px-3 py-1.5 text-[11px] text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink"
              >
                {word}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
