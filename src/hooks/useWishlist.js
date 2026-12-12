import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';

const WishlistContext = createContext(null);

export function WishlistProvider({ children }) {
  const [ids, setIds] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.wishlist, []);
    return Array.isArray(stored) ? stored.filter((id) => typeof id === 'string') : [];
  });

  useEffect(() => {
    writeStorage(STORAGE_KEYS.wishlist, ids);
  }, [ids]);

  const has = useCallback((id) => ids.includes(id), [ids]);

  /** Returns true when the product was added, false when it was removed. */
  const toggle = useCallback((id) => {
    let added = false;
    setIds((prev) => {
      if (prev.includes(id)) {
        added = false;
        return prev.filter((item) => item !== id);
      }
      added = true;
      return [id, ...prev];
    });
    return added;
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({ ids, count: ids.length, toggle, has, clear }),
    [ids, toggle, has, clear],
  );

  return createElement(WishlistContext.Provider, { value }, children);
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used inside <WishlistProvider>');
  return context;
}
