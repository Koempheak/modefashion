import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getUnitPrice } from '../utils/formatPrice';
import { STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';

const CartContext = createContext(null);
const MAX_QUANTITY = 99;

const variantKey = (id, size, color) => `${id}::${size || 'os'}::${color || 'default'}`;

function sanitizeItems(stored) {
  if (!Array.isArray(stored)) return [];
  return stored
    .filter((item) => item && item.id && Number(item.quantity) > 0)
    .map((item) => {
      const stock = Number(item.stock) > 0 ? Number(item.stock) : MAX_QUANTITY;
      return {
        ...item,
        quantity: Math.max(1, Math.min(Number(item.quantity) || 1, Math.min(stock, MAX_QUANTITY))),
        stock,
      };
    });
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => sanitizeItems(readStorage(STORAGE_KEYS.cart, [])));
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, items);
  }, [items]);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);

  const addItem = useCallback((product, options = {}) => {
    if (!product) return { ok: false, limited: false };

    const size = options.size || (product.sizes?.length === 1 ? product.sizes[0] : '');
    const color = options.color || (product.colors?.length === 1 ? product.colors[0].name_en : '');
    const quantity = Math.max(1, Math.floor(Number(options.quantity) || 1));
    const stock = Number(product.stock) > 0 ? Number(product.stock) : MAX_QUANTITY;
    const key = variantKey(product.id, size, color);
    const limit = Math.min(stock, MAX_QUANTITY);

    const entry = {
      key,
      id: product.id,
      name_en: product.name_en,
      name_km: product.name_km,
      brand: product.brand ?? '',
      image: product.images?.[0] ?? '',
      price: getUnitPrice(product),
      regular_price: Number(product.price) || 0,
      size,
      color,
      quantity: Math.min(quantity, limit),
      stock: limit,
    };

    let limited = false;

    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        const nextQuantity = Math.min(existing.quantity + quantity, limit);
        limited = nextQuantity < existing.quantity + quantity;
        return prev.map((item) => (item.key === key ? { ...item, quantity: nextQuantity, stock: limit, price: entry.price } : item));
      }
      limited = entry.quantity < quantity;
      return [...prev, entry];
    });

    if (options.openDrawer !== false) setIsCartOpen(true);
    return { ok: true, limited };
  }, []);

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const incrementItem = useCallback((key) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.key !== key) return item;
        const limit = Math.min(item.stock || MAX_QUANTITY, MAX_QUANTITY);
        return { ...item, quantity: Math.min(item.quantity + 1, limit) };
      }),
    );
  }, []);

  const decrementItem = useCallback((key) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity), 0);
    const itemCount = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const savings = items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.regular_price || item.price) - Number(item.price)) * Number(item.quantity),
      0,
    );
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      itemCount,
      savings: Math.round(savings * 100) / 100,
    };
  }, [items]);

  const value = useMemo(
    () => ({
      items,
      addItem,
      removeItem,
      incrementItem,
      decrementItem,
      clearCart,
      openCart,
      closeCart,
      isCartOpen,
      ...totals,
    }),
    [items, addItem, removeItem, incrementItem, decrementItem, clearCart, openCart, closeCart, isCartOpen, totals],
  );

  return createElement(CartContext.Provider, { value }, children);
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>');
  return context;
}
