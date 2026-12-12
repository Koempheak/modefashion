/** Small validation helpers used by the demo checkout and contact forms. */

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(value ?? '').trim());
}

/** Accepts Cambodian mobile formats: 012 345 678, 012345678, +85512345678. */
export function isValidPhone(value) {
  const digits = String(value ?? '').replace(/[\s\-().]/g, '');
  return /^(?:\+?855|0)\d{8,9}$/.test(digits);
}

export function isNonEmpty(value) {
  return String(value ?? '').trim().length > 0;
}

export function buildOrderCode() {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `MF-${random}`;
}

export function buildOrderId() {
  return `ord-${Date.now()}`;
}
