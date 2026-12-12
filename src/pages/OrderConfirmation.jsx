import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { AlertIcon, CheckIcon } from '../components/Icons';
import SafeImage from '../components/SafeImage';
import { useLanguage } from '../hooks/useLanguage';
import { useOrders } from '../hooks/useOrders';
import { formatDateTime, formatPrice } from '../utils/formatPrice';

export default function OrderConfirmation() {
  const { code } = useParams();
  const { t, pick } = useLanguage();
  const { getOrder } = useOrders();
  const order = getOrder(code);

  if (!order) {
    return (
      <div className="container-x py-20 text-center">
        <AlertIcon className="mx-auto h-8 w-8 text-ink-muted" />
        <h1 className="mt-5 font-display text-3xl">{t('orders.notFound')}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t('orders.notFoundText')}</p>
        <Link to="/my-orders" className="btn-dark mt-8">
          {t('orders.backToOrders')}
        </Link>
      </div>
    );
  }

  const deliveryKey = `orders.delivery${order.delivery_method.charAt(0).toUpperCase()}${order.delivery_method.slice(1)}`;
  const paymentKey = `orders.payment${order.payment_method.toUpperCase()}`;

  return (
    <div className="container-x py-10">
      <Breadcrumbs
        items={[
          { label: t('nav.home'), to: '/' },
          { label: t('orders.title'), to: '/my-orders' },
          { label: order.code },
        ]}
      />

      <div className="mx-auto mt-8 max-w-3xl">
        <div className="border border-ink/10 bg-white p-7 text-center sm:p-10">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-success/10 text-success">
            <CheckIcon className="h-7 w-7" />
          </span>
          <h1 className="mt-5 font-display text-2xl leading-tight sm:text-3xl">{t('checkout.successTitle')}</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">{t('checkout.successText')}</p>

          <p className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 border border-ink/15 px-4 py-2 text-[11px] uppercase tracking-widest2 text-ink">
            {t('checkout.demoOrderId')}: <strong className="font-semibold">{order.code}</strong>
          </p>
          <p className="mt-2 text-[10px] text-ink-muted">{formatDateTime(order.created_at)}</p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/my-orders" className="btn-dark">
              {t('checkout.successCta')}
            </Link>
            <Link to="/shop" className="btn-light">
              {t('checkout.successShop')}
            </Link>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="border border-ink/10 bg-white p-5">
            <p className="eyebrow text-ink-muted">{t('checkout.deliveryTo')}</p>
            <p className="mt-2 text-sm font-medium">{order.customer?.name}</p>
            <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">
              {order.customer?.address}
              <br />
              {order.customer?.province}
              <br />
              {order.customer?.phone}
            </p>
            <p className="mt-3 text-[11px] text-ink-muted">{t(deliveryKey)}</p>
          </div>

          <div className="border border-ink/10 bg-white p-5">
            <p className="eyebrow text-ink-muted">{t('checkout.paymentVia')}</p>
            <p className="mt-2 text-sm font-medium">{t(paymentKey)}</p>
            {order.customer?.note && (
              <>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-ink-muted">{t('orders.note')}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-ink-soft">{order.customer.note}</p>
              </>
            )}
          </div>
        </div>

        <div className="mt-4 border border-ink/10 bg-white">
          <h2 className="border-b border-ink/10 px-5 py-4 text-[11px] font-semibold uppercase tracking-widest2">
            {t('checkout.itemsTitle')}
          </h2>
          <ul className="divide-y divide-ink/5 px-5">
            {order.items.map((item, index) => (
              <li key={`${item.product_id}-${index}`} className="flex items-center gap-3 py-4">
                <SafeImage
                  src={item.image}
                  alt={pick(item, 'name')}
                  wrapperClassName="relative h-20 w-16 shrink-0"
                  className="h-full w-full object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] font-medium text-ink">{pick(item, 'name')}</p>
                  <p className="mt-0.5 text-[10px] text-ink-muted">
                    {[item.size, item.color].filter(Boolean).join(' · ')} · ×{item.quantity}
                  </p>
                </div>
                <span className="shrink-0 text-[12px] font-semibold">{formatPrice(item.price * item.quantity)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-2 border-t border-ink/10 px-5 py-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-soft">{t('cart.subtotal')}</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-soft">{t('checkout.shippingLabel')}</span>
              <span>{order.shipping === 0 ? t('common.free') : formatPrice(order.shipping)}</span>
            </div>
            <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-semibold">
              <span>{t('checkout.totalLabel')}</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-[10px] leading-relaxed text-ink-muted">{t('orders.demoNotice')}</p>
      </div>
    </div>
  );
}
