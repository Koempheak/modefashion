import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { formatPrice } from '../utils/formatPrice';
import { BagIcon, CloseIcon, TrashIcon, TruckIcon } from './Icons';
import QuantityStepper from './QuantityStepper';
import SafeImage from './SafeImage';

const FREE_SHIPPING_THRESHOLD = 99;

/** Slide-over shopping bag with quantity controls and a free-delivery meter. */
export default function CartDrawer() {
  const { t, pick } = useLanguage();
  const { items, isCartOpen, closeCart, subtotal, itemCount, removeItem, incrementItem, decrementItem } = useCart();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isCartOpen) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [isCartOpen, closeCart]);

  if (!mounted || !isCartOpen) return null;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <div className="fixed inset-0 z-[110]" role="dialog" aria-modal="true" aria-label={t('cart.title')}>
      <button
        type="button"
        aria-label={t('common.close')}
        onClick={closeCart}
        className="absolute inset-0 animate-fade-in bg-ink/45 backdrop-blur-[2px]"
      />

      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-card animate-slide-in-right">
        <header className="flex items-center justify-between border-b border-ink/10 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <BagIcon className="h-5 w-5" />
            <h2 className="text-sm font-semibold uppercase tracking-widest2">
              {t('cart.title')}
              <span className="ml-2 text-ink-muted">({itemCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label={t('common.close')}
            className="flex h-9 w-9 items-center justify-center text-ink transition-colors duration-200 hover:text-bronze"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <BagIcon className="h-10 w-10 text-ink-muted/50" />
            <p className="mt-4 font-display text-xl">{t('cart.empty')}</p>
            <p className="mt-2 text-sm text-ink-muted">{t('cart.emptyText')}</p>
            <Link to="/shop" onClick={closeCart} className="btn-dark mt-7">
              {t('cart.continueShopping')}
            </Link>
          </div>
        ) : (
          <>
            <div className="border-b border-ink/10 bg-white px-5 py-3 sm:px-6">
              <p className="flex items-center gap-2 text-[11px] text-ink-soft">
                <TruckIcon className="h-4 w-4 text-bronze" />
                {remaining > 0
                  ? t('cart.freeShippingHint', { amount: formatPrice(remaining) })
                  : t('cart.freeShippingQualified')}
              </p>
              <div className="mt-2 h-1 w-full bg-sand">
                <div className="h-full bg-ink transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <ul className="flex-1 divide-y divide-ink/10 overflow-y-auto px-5 sm:px-6">
              {items.map((item) => (
                <li key={item.key} className="flex gap-4 py-5">
                  <Link to={`/product/${item.id}`} onClick={closeCart} className="shrink-0">
                    <SafeImage
                      src={item.image}
                      alt={pick(item, 'name')}
                      wrapperClassName="relative h-28 w-[84px]"
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-widest text-ink-muted">{item.brand}</p>
                        <h3 className="mt-0.5 truncate text-[13px] font-medium">
                          <Link to={`/product/${item.id}`} onClick={closeCart} className="transition-colors duration-200 hover:text-bronze">
                            {pick(item, 'name')}
                          </Link>
                        </h3>
                        <p className="mt-1 text-[11px] text-ink-muted">
                          {item.size ? `${t('common.size')}: ${item.size}` : ''}
                          {item.size && item.color ? ' · ' : ''}
                          {item.color ? `${t('common.colour')}: ${item.color}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.key)}
                        aria-label={t('cart.remove')}
                        className="mt-0.5 shrink-0 text-ink-muted transition-colors duration-200 hover:text-sale"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-end justify-between pt-3">
                      <QuantityStepper
                        value={item.quantity}
                        min={1}
                        max={item.stock}
                        size="sm"
                        label={t('common.quantity')}
                        onChange={(next) => {
                          if (next > item.quantity) incrementItem(item.key);
                          else decrementItem(item.key);
                        }}
                      />
                      <span className="text-[13px] font-semibold">{formatPrice(item.price * item.quantity)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t border-ink/10 bg-white px-5 py-5 sm:px-6">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-soft">{t('cart.subtotal')}</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <p className="mt-1 text-[11px] text-ink-muted">{t('cart.taxesNote')}</p>
              <div className="mt-4 grid gap-2">
                <Link to="/checkout" onClick={closeCart} className="btn-dark w-full">
                  {t('cart.proceedCheckout')}
                </Link>
                <Link to="/cart" onClick={closeCart} className="btn-light w-full">
                  {t('cart.title')}
                </Link>
              </div>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
