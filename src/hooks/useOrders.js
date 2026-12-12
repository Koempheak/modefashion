import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import seedOrders from '../data/orders.json';
import { STORAGE_KEYS, readStorage, removeStorage, writeStorage } from '../utils/storage';
import { buildOrderCode, buildOrderId } from '../utils/validation';

const OrderContext = createContext(null);

export const ORDER_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export const STATUS_STYLES = {
  pending: 'border-amber-300/70 bg-amber-50 text-amber-800',
  processing: 'border-sky-300/70 bg-sky-50 text-sky-800',
  shipped: 'border-indigo-300/70 bg-indigo-50 text-indigo-800',
  delivered: 'border-emerald-300/70 bg-emerald-50 text-emerald-800',
  cancelled: 'border-red-300/70 bg-red-50 text-red-800',
};

const initialOrders = () => {
  const stored = readStorage(STORAGE_KEYS.orders, null);
  return Array.isArray(stored) ? stored : seedOrders;
};

export function OrderProvider({ children }) {
  const [orders, setOrders] = useState(initialOrders);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.orders, orders);
  }, [orders]);

  const getOrder = useCallback(
    (id) => orders.find((order) => order.code === id || order.id === id) ?? null,
    [orders],
  );

  const createOrder = useCallback((draft) => {
    const order = {
      id: buildOrderId(),
      code: buildOrderCode(),
      created_at: new Date().toISOString(),
      status: 'pending',
      customer: draft.customer ?? {},
      delivery_method: draft.delivery_method ?? 'standard',
      payment_method: draft.payment_method ?? 'cod',
      items: (draft.items ?? []).map((item) => ({
        product_id: item.id,
        name_en: item.name_en,
        name_km: item.name_km,
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 1,
        size: item.size ?? '',
        color: item.color ?? '',
        image: item.image ?? '',
      })),
      subtotal: Number(draft.subtotal) || 0,
      shipping: Number(draft.shipping) || 0,
      discount: Number(draft.discount) || 0,
      total: Number(draft.total) || 0,
      payment: draft.payment ?? {},
    };
    setOrders((prev) => [order, ...prev]);
    return order;
  }, []);

  const updateOrderStatus = useCallback((id, status) => {
    if (!ORDER_STATUSES.includes(status)) return;
    setOrders((prev) =>
      prev.map((order) => (order.id === id || order.code === id ? { ...order, status } : order)),
    );
  }, []);

  const resetOrders = useCallback(() => {
    removeStorage(STORAGE_KEYS.orders);
    setOrders(seedOrders);
  }, []);

  const value = useMemo(
    () => ({ orders, getOrder, createOrder, updateOrderStatus, resetOrders }),
    [orders, getOrder, createOrder, updateOrderStatus, resetOrders],
  );

  return createElement(OrderContext.Provider, { value }, children);
}

export function useOrders() {
  const context = useContext(OrderContext);
  if (!context) throw new Error('useOrders must be used inside <OrderProvider>');
  return context;
}
