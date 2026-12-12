import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import { BagIcon, HeartIcon } from '../components/Icons';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { useWishlist } from '../hooks/useWishlist';

export default function Wishlist() {
  const { t } = useLanguage();
  const { ids, clear, count } = useWishlist();
  const { products } = useProducts();
  const { addItem } = useCart();
  const { push } = useToast();

  const saved = useMemo(
    () => ids.map((id) => products.find((product) => product.id === id)).filter(Boolean),
    [ids, products],
  );

  const addAll = () => {
    saved.forEach((product) => {
      addItem(product, {
        size: product.sizes?.[0],
        color: product.colors?.[0]?.name_en,
        quantity: 1,
        openDrawer: false,
      });
    });
    push(t('wishlist.addedCount', { count: saved.length }));
  };

  return (
    <div className="container-x py-10">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('wishlist.title') }]} />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl">{t('wishlist.title')}</h1>
          <p className="mt-2 text-sm text-ink-muted">{t('wishlist.subtitle')}</p>
        </div>
        {saved.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={clear} className="text-[10px] font-semibold uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-sale">
              {t('shop.clearFilters')}
            </button>
            <button type="button" onClick={addAll} className="btn-dark">
              {t('wishlist.addAllToBag')}
            </button>
          </div>
        )}
      </div>

      {saved.length === 0 ? (
        <EmptyState
          className="mt-10"
          icon={HeartIcon}
          title={t('wishlist.empty')}
          text={t('wishlist.emptyText')}
          actionLabel={t('wishlist.continueShopping')}
          actionTo="/shop"
        />
      ) : (
        <>
          <p className="mt-6 text-[11px] uppercase tracking-widest2 text-ink-muted">{t('wishlist.countLabel', { count })}</p>
          <div className="mt-6">
            <ProductGrid products={saved} />
          </div>
          <div className="mt-12 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-8">
            <Link to="/shop" className="btn-light">
              {t('wishlist.continueShopping')}
            </Link>
            <button type="button" onClick={addAll} className="btn-dark">
              <BagIcon className="h-4 w-4" />
              {t('wishlist.addAllToBag')}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
