/**
 * Currency + price helpers. MODE FASHION prices are displayed in USD,
 * with an approximate riel conversion offered on product pages.
 */

const usdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return usdFormatter.format(0);
  return usdFormatter.format(amount);
}

/** Approximate riel value (demo rate only — not a real exchange service). */
const USD_TO_KHR = 4100;

export function formatRiel(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return '៛0';
  return `≈ ៛${Math.round(amount * USD_TO_KHR).toLocaleString('en-US')}`;
}

/** Unit price: sale price when present, otherwise the regular price. */
export function getUnitPrice(product) {
  if (!product) return 0;
  const sale = Number(product.sale_price);
  if (product.is_sale && Number.isFinite(sale) && sale > 0) return sale;
  return Number(product.price) || 0;
}

export function getDiscountPercent(product) {
  const price = Number(product?.price);
  const sale = Number(product?.sale_price);
  if (!price || !Number.isFinite(sale) || sale >= price) return 0;
  return Math.round(((price - sale) / price) * 100);
}

export function formatDate(iso, lang = 'en') {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'km' ? 'km-KH' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
  } catch {
    return date.toDateString();
  }
}

export function formatDateTime(iso, lang = 'en') {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  try {
    return new Intl.DateTimeFormat(lang === 'km' ? 'km-KH' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return date.toLocaleString();
  }
}
