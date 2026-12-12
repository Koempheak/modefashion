import { getUnitPrice } from './formatPrice';

export const SORT_OPTIONS = [
  { id: 'newest', key: 'shop.sortNewest' },
  { id: 'best', key: 'shop.sortBestSelling' },
  { id: 'price-asc', key: 'shop.sortPriceAsc' },
  { id: 'price-desc', key: 'shop.sortPriceDesc' },
  { id: 'rating', key: 'shop.sortRating' },
];

export const PRICE_RANGES = [
  { id: 'under50', key: 'shop.under50', min: 0, max: 50 },
  { id: '50-100', key: 'shop.between50and100', min: 50, max: 100 },
  { id: '100-200', key: 'shop.between100and200', min: 100, max: 200 },
  { id: 'over200', key: 'shop.over200', min: 200, max: Number.POSITIVE_INFINITY },
];

export const EMPTY_FILTERS = {
  query: '',
  categories: [],
  subcategories: [],
  sizes: [],
  colors: [],
  priceRanges: [],
  inStockOnly: false,
  onSaleOnly: false,
  tag: '',
};

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

function matchesQuery(product, query) {
  if (!query) return true;
  const haystack = normalizeText(
    [
      product.name_en,
      product.name_km,
      product.brand,
      product.category,
      product.subcategory,
      product.description_en,
      product.description_km,
    ].join(' '),
  );
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(normalizeText(term)));
}

function matchesTag(product, tag) {
  if (tag === 'new') return Boolean(product.is_new);
  if (tag === 'best') return Boolean(product.is_best_seller);
  if (tag === 'sale') return Boolean(product.is_sale);
  return true;
}

function matchesPrice(product, ranges) {
  if (!ranges.length) return true;
  const price = getUnitPrice(product);
  return ranges.some((id) => {
    const range = PRICE_RANGES.find((item) => item.id === id);
    if (!range) return true;
    return price >= range.min && price < range.max;
  });
}

function filterProducts(products, filters = {}) {
  const active = { ...EMPTY_FILTERS, ...filters };
  const query = normalizeText(active.query);

  return products.filter((product) => {
    if (active.categories.length && !active.categories.includes(product.category)) return false;
    if (active.subcategories.length && !active.subcategories.includes(product.subcategory)) return false;
    if (active.sizes.length && !product.sizes?.some((size) => active.sizes.includes(size))) return false;
    if (active.colors.length && !product.colors?.some((color) => active.colors.includes(color.name_en))) return false;
    if (active.inStockOnly && !(Number(product.stock) > 0)) return false;
    if (active.onSaleOnly && !product.is_sale) return false;
    if (!matchesTag(product, active.tag)) return false;
    if (!matchesPrice(product, active.priceRanges)) return false;
    if (!matchesQuery(product, query)) return false;
    return true;
  });
}

export function sortProducts(products, sort = 'newest') {
  const list = [...products];
  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => getUnitPrice(a) - getUnitPrice(b));
    case 'price-desc':
      return list.sort((a, b) => getUnitPrice(b) - getUnitPrice(a));
    case 'rating':
      return list.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case 'best':
      return list.sort((a, b) => {
        if (Boolean(b.is_best_seller) !== Boolean(a.is_best_seller)) return Number(b.is_best_seller) - Number(a.is_best_seller);
        return (b.reviews ?? 0) - (a.reviews ?? 0);
      });
    case 'newest':
    default:
      return list.sort((a, b) => new Date(b.created_at ?? 0) - new Date(a.created_at ?? 0));
  }
}

export function applyFilters(products, filters, sort) {
  return sortProducts(filterProducts(products, filters), sort);
}

/** Collect the facets (sizes, colours) that exist in a product list. */
export function collectFacets(products) {
  const sizes = new Set();
  const colors = new Map();
  products.forEach((product) => {
    (product.sizes ?? []).forEach((size) => sizes.add(size));
    (product.colors ?? []).forEach((color) => {
      if (color?.name_en && !colors.has(color.name_en)) colors.set(color.name_en, color);
    });
  });
  const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
  const orderedSizes = [...sizes].sort((a, b) => {
    const ai = sizeOrder.indexOf(a);
    const bi = sizeOrder.indexOf(b);
    if (ai !== -1 && bi !== -1) return ai - bi;
    if (ai !== -1) return -1;
    if (bi !== -1) return 1;
    return String(a).localeCompare(String(b), undefined, { numeric: true });
  });
  return { sizes: orderedSizes, colors: [...colors.values()] };
}
