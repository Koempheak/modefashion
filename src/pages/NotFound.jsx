import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';

export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="container-x flex flex-col items-center justify-center py-24 text-center">
      <p className="font-display text-6xl text-ink/20">404</p>
      <h1 className="mt-4 font-display text-3xl">{t('shop.noResultsTitle')}</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink-muted">{t('shop.noResultsText')}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-dark">
          {t('nav.home')}
        </Link>
        <Link to="/shop" className="btn-light">
          {t('product.backToShop')}
        </Link>
      </div>
    </div>
  );
}
