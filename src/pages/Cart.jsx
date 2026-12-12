import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import { BagIcon, TagIcon, TrashIcon, TruckIcon } from '../components/Icons';
import QuantityStepper from '../components/QuantityStepper';
import SafeImage from '../components/SafeImage';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../hooks/useToast';
import { formatPrice } from '../utils/formatPrice';

const PROMOS = { MODE10: 0.1, WELCOME5: 0.05 };
const FREE_SHIPPING_THRESHOLD = 99;
const STANDARD_SHIPPING = 4.5;

export default function Cart() {
  const { t, pick } = useLanguage();
  const { push } = useToast();
  const { items, subtotal, itemCount, removeItem, incrementItem, decrementItem, clearCart, savings } = useCart();

  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [promoError, setPromoError] = useState('');

  const discount = useMemo(() => {
    const rate = PROMOS[appliedPromo];
    return rate ? Math.round(subtotal * rate * 100) / 100 : 0;
  }, [appliedPromo, subtotal]);

  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING;
  const total = Math.max(0, subtotal - discount + shipping);
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const applyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (!PROMOS[code]) {
      setPromoError(t('cart.promoInvalid'));
      setAppliedPromo('');
      return;
    }
    setPromoError('');
    setAppliedPromo(code);
    push(t('cart.promoApplied'));
  };

  if (items.length === 0) {
    return (
      <div className="container-x py-16">
        <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('cart.title') }]} />
        <h1 className="mt-5 font-display text-3xl sm:text-4xl">{t('cart.title')}</h1>
        <EmptyState
          className="mt-10"
          icon={BagIcon}
          title={t('cart.empty')}
          text={t('cart.emptyText')}
          actionLabel={t('cart.continueShopping')}
          actionTo="/shop"
        />
      </div>
    );
  }

  return (
    <div className="container-x py-10">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('cart.title') }]} />
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{t('cart.title')}</h1>
          <p className="mt-2 text-sm text-ink-muted">{t('cart.subtitle')}</p>
        </div>
        <p className="text-[11px] uppercase tracking-widest2 text-ink-muted">
          {itemCount} {t('cart.itemsLabel')}
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div className="border-t border-ink/15">
            {items.map((item) => (
              <div key={item.key} className="flex gap-4 border-b border-ink/10 py-5 sm:gap-5">
                <Link to={`/product/${item.id}`} className="shrink-0">
                  <SafeImage
                    src={item.image}
                    alt={pick(item, 'name')}
                    wrapperClassName="relative h-32 w-24 sm:h-36 sm:w-28"
                    className="h-full w-full object-cover"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="eyebrow text-ink-muted">{item.brand}</p>
                      <h2 className="mt-1 text-sm font-medium">
                        <Link to={`/product/${item.id}`} className="transition-colors duration-200 hover:text-bronze">
                          {pick(item, 'name')}
                        </Link>
                      </h2>
                      <p className="mt-1 text-[11px] text-ink-muted">
                        {item.size ? `${t('cart.sizeLabel')}: ${item.size}` : ''}
                        {item.size && item.color ? ' · ' : ''}
                        {item.color ? `${t('cart.colorLabel')}: ${item.color}` : ''}
                      </p>
                      <p className="mt-1.5 text-[12px] text-ink-soft">{formatPrice(item.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        removeItem(item.key);
                        push(t('cart.removed'), { tone: 'info' });
                      }}
                      aria-label={t('cart.remove')}
                      className="shrink-0 text-ink-muted transition-colors duration-200 hover:text-sale"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-3">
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
                    <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/shop"
              className="text-[10px] font-semibold uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-ink"
            >
              {t('cart.continueShopping')}
            </Link>
            <button
              type="button"
              onClick={() => {
                clearCart();
                push(t('cart.removed'), { tone: 'info' });
              }}
              className="text-[10px] font-semibold uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-sale"
            >
              {t('cart.clearCart')}
            </button>
          </div>
        </div>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-ink/10 bg-white p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('cart.orderTotal')}</h2>

            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">{t('cart.subtotal')}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {savings > 0 && (
                <div className="flex justify-between text-sale">
                  <span>{t('common.sale')}</span>
                  <span>-{formatPrice(savings)}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-success">
                  <span>
                    {t('cart.promoLabel')} ({appliedPromo})
                  </span>
                  <span>-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-soft">{t('cart.shipping')}</span>
                <span>{shipping === 0 ? t('cart.shippingFree') : formatPrice(shipping)}</span>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4 text-base font-semibold">
              <span>{t('cart.total')}</span>
              <span>{formatPrice(total)}</span>
            </div>

            <p className="mt-2 text-[10px] leading-relaxed text-ink-muted">{t('cart.taxesNote')}</p>

            {remaining > 0 ? (
              <p className="mt-4 flex items-center gap-2 border border-ink/10 bg-cream px-3 py-2 text-[11px] text-ink-soft">
                <TruckIcon className="h-4 w-4 shrink-0 text-bronze" />
                {t('cart.freeShippingHint', { amount: formatPrice(remaining) })}
              </p>
            ) : (
              <p className="mt-4 flex items-center gap-2 border border-success/30 bg-success/5 px-3 py-2 text-[11px] text-success">
                <TruckIcon className="h-4 w-4 shrink-0" />
                {t('cart.freeShippingQualified')}
              </p>
            )}

            <div className="mt-5">
              <label htmlFor="promo" className="label">
                {t('cart.promoLabel')}
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <TagIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
                  <input
                    id="promo"
                    value={promoCode}
                    onChange={(event) => {
                      setPromoCode(event.target.value);
                      setPromoError('');
                    }}
                    placeholder={t('cart.promoPlaceholder')}
                    className="input pl-9 uppercase"
                  />
                </div>
                <button type="button" onClick={applyPromo} className="btn-outline px-4">
                  {t('cart.promoApply')}
                </button>
              </div>
              {promoError && <p className="field-error">{promoError}</p>}
              {appliedPromo && <p className="mt-1.5 text-[11px] font-medium text-success">{t('cart.promoApplied')}</p>}
            </div>

            <Link to="/checkout" className="btn-dark mt-6 w-full">
              {t('cart.proceedCheckout')}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
