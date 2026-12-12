import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import { PackageIcon } from '../components/Icons';
import OrderRow from '../components/OrderRow';
import { useLanguage } from '../hooks/useLanguage';
import { useOrders } from '../hooks/useOrders';

export default function MyOrders() {
  const { t } = useLanguage();
  const { orders } = useOrders();
  const [openId, setOpenId] = useState(orders[0]?.id ?? null);

  return (
    <div className="container-x py-10">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('orders.title') }]} />

      <div className="mt-5">
        <h1 className="font-display text-3xl sm:text-4xl">{t('orders.title')}</h1>
        <p className="mt-2 text-sm text-ink-muted">{t('orders.subtitle')}</p>
      </div>

      <div className="mt-4 flex items-start gap-2.5 border border-bronze/30 bg-bronze/5 px-4 py-3 text-[11px] leading-relaxed text-ink-soft">
        <PackageIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
        {t('orders.demoNotice')}
      </div>

      {orders.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={PackageIcon}
          title={t('orders.empty')}
          text={t('orders.emptyText')}
          actionLabel={t('orders.startShopping')}
          actionTo="/shop"
        />
      ) : (
        <div className="mt-8 space-y-4">
          {orders.map((order) => (
            <OrderRow
              key={order.id}
              order={order}
              open={openId === order.id}
              onToggle={() => setOpenId(openId === order.id ? null : order.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
