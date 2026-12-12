import { Link } from 'react-router-dom';
import { ChevronDownIcon } from './Icons';
import SafeImage from './SafeImage';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { STATUS_STYLES } from '../hooks/useOrders';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { formatDate, formatPrice } from '../utils/formatPrice';

/**
 * Single demo order card with expandable detail and a re-order action.
 * Shared by the My Orders page (and reusable in the admin view).
 */
export default function OrderRow({ order, open = false, onToggle }) {
  const { t, pick } = useLanguage();
  const { getProduct } = useProducts();
  const { addItem } = useCart();
  const { push } = useToast();

  const statusLabel = t(`orders.status${order.status.charAt(0).toUpperCase()}${order.status.slice(1)}`);

  const reorder = () => {
    let added = 0;
    order.items.forEach((item) => {
      const product = getProduct(item.product_id);
      if (product) {
        addItem(product, {
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          openDrawer: false,
        });
        added += 1;
      }
    });
    push(added > 0 ? t('orders.reorderSuccess') : t('shop.noResultsTitle'), { tone: added > 0 ? 'success' : 'error' });
  };

  return (
    <article className="border border-ink/10 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[13px] font-semibold tracking-wide">{order.code}</p>
            <span className={`badge border ${STATUS_STYLES[order.status] ?? 'border-ink/15 bg-cream text-ink'}`}>
              {statusLabel}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-ink-muted">
            {t('orders.placedOn')} {formatDate(order.created_at)} · {order.items.length} {t('orders.items')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold">{formatPrice(order.total)}</span>
          <button type="button" onClick={reorder} className="btn-outline px-4 py-2">
            {t('orders.reorder')}
          </button>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            className="inline-flex items-center gap-1.5 border border-ink/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 hover:border-ink"
          >
            {open ? t('orders.hideDetails') : t('orders.viewDetails')}
            <ChevronDownIcon className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-ink/10 bg-cream/60 p-5">
          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <ul className="divide-y divide-ink/10">
              {order.items.map((item, index) => (
                <li key={`${order.id}-${item.product_id}-${index}`} className="flex items-center gap-3 py-3">
                  <SafeImage
                    src={item.image}
                    alt={pick(item, 'name')}
                    wrapperClassName="relative h-16 w-14 shrink-0"
                    className="h-full w-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${item.product_id}`}
                      className="block truncate text-[12px] font-medium transition-colors duration-200 hover:text-bronze"
                    >
                      {pick(item, 'name')}
                    </Link>
                    <p className="mt-0.5 text-[10px] text-ink-muted">
                      {[item.size, item.color].filter(Boolean).join(' · ')} · ×{item.quantity}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-3 text-[11px]">
              <div>
                <p className="font-semibold uppercase tracking-widest text-ink-muted">{t('orders.shippingAddress')}</p>
                <p className="mt-1.5 leading-relaxed text-ink-soft">
                  {order.customer?.name}
                  <br />
                  {order.customer?.address}
                  <br />
                  {order.customer?.province}
                  <br />
                  {order.customer?.phone}
                </p>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-2 text-ink-soft">
                <span>{t('orders.delivery')}</span>
                <span>
                  {t(`orders.delivery${order.delivery_method.charAt(0).toUpperCase()}${order.delivery_method.slice(1)}`)}
                </span>
              </div>
              <div className="flex justify-between text-ink-soft">
                <span>{t('orders.payment')}</span>
                <span>{t(`orders.payment${order.payment_method.toUpperCase()}`)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-2 font-semibold text-ink">
                <span>{t('orders.total')}</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </article>
  );
}
