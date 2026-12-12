import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../hooks/useToast';
import { useWishlist } from '../hooks/useWishlist';
import { formatPrice, getDiscountPercent, getUnitPrice } from '../utils/formatPrice';
import { BagIcon, HeartIcon } from './Icons';
import RatingStars from './RatingStars';
import SafeImage from './SafeImage';

export default function ProductCard({ product, className = '' }) {
  const { t, pick, lang } = useLanguage();
  const { addItem } = useCart();
  const { has, toggle } = useWishlist();
  const { push } = useToast();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);

  if (!product) return null;

  const name = pick(product, 'name');
  const secondaryName = lang === 'km' ? product.name_en : product.name_km;
  const price = getUnitPrice(product);
  const discount = getDiscountPercent(product);
  const soldOut = Number(product.stock) <= 0;
  const wished = has(product.id);
  const singleVariant = (product.sizes?.length ?? 0) <= 1;
  const href = `/product/${product.id}`;

  const stop = (event) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleQuickAdd = (event) => {
    stop(event);
    if (soldOut) return;
    addItem(product, {
      size: product.sizes?.[0] ?? 'One Size',
      color: product.colors?.[0]?.name_en ?? '',
      quantity: 1,
    });
    push(t('product.addedToBag'));
  };

  const handleWishlist = (event) => {
    stop(event);
    const added = toggle(product.id);
    push(added ? t('product.wishlistAdded') : t('product.wishlistRemoved'), { tone: added ? 'success' : 'info' });
  };

  return (
    <article
      className={`group relative flex flex-col ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative">
        <Link to={href} aria-label={name} className="block focus-visible:outline-offset-4">
          <div className="relative aspect-fashion w-full overflow-hidden bg-sand">
            <SafeImage
              src={product.images?.[0]}
              alt={name}
              wrapperClassName="absolute inset-0"
              className="h-full w-full object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-[1.045]"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
            {product.images?.[1] && (
              <SafeImage
                src={product.images[1]}
                alt=""
                wrapperClassName={`absolute inset-0 transition-opacity duration-500 ${hovered ? 'opacity-100' : 'opacity-0'}`}
                className="h-full w-full object-cover"
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              />
            )}

            <div className="pointer-events-none absolute left-3 top-3 flex flex-col items-start gap-1.5">
              {discount > 0 && <span className="badge bg-sale text-white">-{discount}%</span>}
              {product.is_new && discount === 0 && <span className="badge bg-white text-ink">NEW</span>}
              {product.is_best_seller && discount === 0 && !product.is_new && (
                <span className="badge bg-ink text-cream">{t('common.bestSeller')}</span>
              )}
              {soldOut && <span className="badge bg-ink-muted text-white">{t('common.outOfStock')}</span>}
            </div>
          </div>
        </Link>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label={wished ? t('common.inWishlist') : t('common.addToWishlist')}
          aria-pressed={wished}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center bg-white/85 text-ink backdrop-blur transition-all duration-200 hover:bg-white"
        >
          <HeartIcon filled={wished} className={`h-4 w-4 ${wished ? 'text-sale' : ''}`} />
        </button>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 translate-y-2 opacity-0 transition-all duration-300 ease-smooth group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 max-lg:hidden">
          {soldOut ? (
            <span className="flex w-full items-center justify-center bg-cream/95 py-3 text-[10px] font-semibold uppercase tracking-widest2 text-ink-muted backdrop-blur">
              {t('common.outOfStock')}
            </span>
          ) : singleVariant ? (
            <button
              type="button"
              onClick={handleQuickAdd}
              className="flex w-full items-center justify-center gap-2 bg-ink/95 py-3 text-[10px] font-semibold uppercase tracking-widest2 text-cream backdrop-blur transition-colors duration-200 hover:bg-ink"
            >
              <BagIcon className="h-3.5 w-3.5" />
              {t('common.addToCart')}
            </button>
          ) : (
            <button
              type="button"
              onClick={(event) => {
                stop(event);
                navigate(href);
              }}
              className="flex w-full items-center justify-center gap-2 bg-ink/95 py-3 text-[10px] font-semibold uppercase tracking-widest2 text-cream backdrop-blur transition-colors duration-200 hover:bg-ink"
            >
              {t('product.selectSize')}
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col pt-4">
        <p className="eyebrow text-ink-muted">{product.brand}</p>
        <h3 className="mt-1.5 text-[13px] font-medium leading-snug text-ink">
          <Link to={href} className="link-underline">
            {name}
          </Link>
        </h3>
        {secondaryName && <p className="mt-0.5 line-clamp-1 text-[11px] text-ink-muted/80">{secondaryName}</p>}

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className={`text-[13px] font-semibold ${discount > 0 ? 'text-sale' : 'text-ink'}`}>{formatPrice(price)}</span>
          {discount > 0 && <span className="text-[11px] text-ink-muted line-through">{formatPrice(product.price)}</span>}
        </div>

        <div className="mt-auto flex items-center justify-between pt-2.5">
          <RatingStars value={product.rating} reviews={product.reviews} />
          {product.colors?.length > 0 && (
            <span className="flex items-center gap-1">
              {product.colors.slice(0, 4).map((color) => (
                <span
                  key={color.name_en}
                  title={color[`name_${lang}`] ?? color.name_en}
                  className="h-2.5 w-2.5 rounded-full border border-ink/20"
                  style={{ backgroundColor: color.hex }}
                />
              ))}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
