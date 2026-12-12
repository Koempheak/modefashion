/**
 * Safe localStorage helpers.
 * The app is frontend-only, so all "database" state lives here.
 */

const PREFIX = 'mode-fashion:';

export const STORAGE_KEYS = {
  language: 'language',
  cart: 'cart',
  wishlist: 'wishlist',
  products: 'products',
  categories: 'categories',
  orders: 'orders',
  newsletter: 'newsletter',
  messages: 'messages',
};

export function readStorage(key, fallback = null) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStorage(key, value) {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(PREFIX + key);
  } catch {
  }
}

