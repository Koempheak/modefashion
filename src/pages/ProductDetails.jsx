import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import { CheckIcon, HeartIcon, RefreshIcon, ShieldIcon, TruckIcon } from '../components/Icons';
import ProductGrid from '../components/ProductGrid';
import QuantityStepper from '../components/QuantityStepper';
import RatingStars from '../components/RatingStars';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import SectionHeading from '../components/SectionHeading';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { useToast } from '../hooks/useToast';
import { useWishlist } from '../hooks/useWishlist';
import { formatPrice, formatRiel, getDiscountPercent, getUnitPrice } from '../utils/formatPrice';
import { sortProducts } from '../utils/productFilters';

const SIZE_GUIDE = [
  { size: 'XS', chest: '80–84', waist: '62–66' },
  { size: 'S', chest: '86–90', waist: '68–72' },
  { size: 'M', chest: '92–96', waist: '74–78' },
  { size: 'L', chest: '98–102', waist: '80–84' },
  { size: 'XL', chest: '104–108', waist: '86–90' },
  { size: 'XXL', chest: '110–114', waist: '92–96' },
];

export default function ProductDetails() {
  const { id } = useParams();
  const { t, pick, lang } = useLanguage();
  const { products, getProduct, categories } = useProducts();
  const { addItem } = useCart();
  const wishlist = useWishlist();
  const { push } = useToast();

  const product = getProduct(id);

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState('description');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveImage(0);
    setQuantity(1);
    setTab('description');
    setShowSizeGuide(false);
    setError('');
    if (product) {
      setSelectedSize(product.sizes?.length === 1 ? product.sizes[0] : '');
      setSelectedColor(product.colors?.[0]?.name_en ?? '');
    }
  }, [product?.id]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCategory = products.filter((item) => item.category === product.category && item.id !== product.id);
    return sortProducts(sameCategory, 'best').slice(0, 4);
  }, [products, product]);

  if (!product) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="font-display text-3xl">{t('product.notFound')}</h1>
        <p className="mt-3 text-sm text-ink-muted">{t('product.notFoundText')}</p>
        <Link to="/shop" className="btn-dark mt-8">
          {t('product.backToShop')}
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ['/images/placeholder.svg'];
  const price = getUnitPrice(product);
  const discount = getDiscountPercent(product);
  const soldOut = Number(product.stock) <= 0;
  const lowStock = !soldOut && Number(product.stock) <= 10;
  const wished = wishlist.has(product.id);
  const category = categories.find((item) => item.slug === product.category);
  const secondaryName = lang === 'km' ? product.name_en : product.name_km;

  const handleAddToBag = () => {
    if (!selectedSize && product.sizes?.length > 1) {
      setError(t('product.selectOptionsError'));
      return;
    }
    setError('');
    addItem(product, { size: selectedSize || product.sizes?.[0], color: selectedColor, quantity });
    push(t('product.addedToBag'));
  };

  return (
    <div className="pb-16">
      <div className="container-x pt-6">
        <Breadcrumbs
          items={[
            { label: t('nav.home'), to: '/' },
            { label: pick(category, 'name') || t('nav.shop'), to: `/${product.category}` },
            { label: pick(product, 'name') },
          ]}
        />
      </div>

      <div className="container-x mt-6 grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
        {/* Gallery */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="flex gap-3 overflow-x-auto sm:w-20 sm:flex-col sm:overflow-visible">
            {images.map((image, index) => (
              <button
                key={`${image}-${index}`}
                type="button"
                onClick={() => setActiveImage(index)}
                aria-label={`${pick(product, 'name')} ${index + 1}`}
                aria-pressed={activeImage === index}
                className={`relative shrink-0 border transition-colors duration-200 ${
                  activeImage === index ? 'border-ink' : 'border-transparent hover:border-ink/30'
                }`}
              >
                <SafeImage
                  src={image}
                  alt=""
                  wrapperClassName="relative h-20 w-16 sm:h-24 sm:w-20"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="relative flex-1 bg-sand">
            <SafeImage
              src={images[activeImage]}
              alt={pick(product, 'name')}
              wrapperClassName="relative aspect-[4/5] w-full"
              className="h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
            {discount > 0 && <span className="badge absolute left-4 top-4 bg-sale text-white">-{discount}%</span>}
            {product.is_new && discount === 0 && <span className="badge absolute left-4 top-4 bg-white text-ink">NEW</span>}
          </div>
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow text-bronze">{product.brand}</p>
          <h1 className="mt-2.5 font-display text-3xl leading-tight sm:text-4xl">{pick(product, 'name')}</h1>
          {secondaryName && <p className="mt-1.5 text-sm text-ink-muted">{secondaryName}</p>}

          <div className="mt-3 flex flex-wrap items-center gap-4">
            <RatingStars value={product.rating} reviews={product.reviews} size="lg" showValue />
            <span className="text-[11px] text-ink-muted">SKU: {product.id.toUpperCase()}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-end gap-3">
            <span className={`text-2xl font-semibold ${discount > 0 ? 'text-sale' : 'text-ink'}`}>{formatPrice(price)}</span>
            {discount > 0 && (
              <>
                <span className="text-sm text-ink-muted line-through">{formatPrice(product.price)}</span>
                <span className="badge bg-sale/10 text-sale">-{discount}%</span>
              </>
            )}
            <span className="w-full text-[11px] text-ink-muted">{formatRiel(price)}</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-ink-soft">{pick(product, 'description')}</p>

          <div className="mt-7">
            <p className="label mb-0">
              {t('product.selectColor')}
              {selectedColor && (
                <span className="ml-2 font-normal normal-case tracking-normal text-ink-muted">— {selectedColor}</span>
              )}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              {product.colors.map((color) => {
                const active = selectedColor === color.name_en;
                return (
                  <button
                    key={color.name_en}
                    type="button"
                    onClick={() => setSelectedColor(color.name_en)}
                    aria-label={color[`name_${lang}`] ?? color.name_en}
                    aria-pressed={active}
                    title={color[`name_${lang}`] ?? color.name_en}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all duration-200 ${
                      active ? 'border-ink' : 'border-transparent hover:border-ink/30'
                    }`}
                  >
                    <span className="h-6 w-6 rounded-full border border-ink/15" style={{ backgroundColor: color.hex }} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="label mb-0">{t('product.selectSize')}</p>
              <button
                type="button"
                onClick={() => setShowSizeGuide((prev) => !prev)}
                className="text-[10px] uppercase tracking-widest2 text-ink-muted underline underline-offset-4 transition-colors duration-200 hover:text-ink"
              >
                {t('product.sizeGuide')}
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setError('');
                    }}
                    aria-pressed={active}
                    className={`min-w-[52px] border px-4 py-2.5 text-[12px] transition-colors duration-200 ${
                      active ? 'border-ink bg-ink text-cream' : 'border-ink/20 text-ink-soft hover:border-ink hover:text-ink'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {showSizeGuide && (
              <div className="mt-4 border border-ink/10 bg-white p-4">
                <table className="w-full text-left text-[11px]">
                  <thead className="text-[10px] uppercase tracking-widest2 text-ink-muted">
                    <tr>
                      <th className="pb-2">{t('common.size')}</th>
                      <th className="pb-2">Chest (cm)</th>
                      <th className="pb-2">Waist (cm)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ink/5">
                    {SIZE_GUIDE.map((row) => (
                      <tr key={row.size}>
                        <td className="py-1.5 font-medium">{row.size}</td>
                        <td className="py-1.5 text-ink-muted">{row.chest}</td>
                        <td className="py-1.5 text-ink-muted">{row.waist}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">{t('product.sizeGuideNote')}</p>
              </div>
            )}
          </div>

          <p
            className={`mt-5 flex items-center gap-2 text-[11px] font-medium ${
              soldOut ? 'text-sale' : lowStock ? 'text-amber-700' : 'text-success'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? 'bg-sale' : lowStock ? 'bg-amber-600' : 'bg-success'}`} />
            {soldOut
              ? t('product.stockOut')
              : lowStock
              ? `${t('product.stockLow')} (${product.stock})`
              : `${t('product.stockAvailable')} (${product.stock})`}
          </p>

          {error && (
            <p className="mt-3 border border-sale/30 bg-sale/5 px-3 py-2 text-[11px] font-medium text-sale" role="alert">
              {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <QuantityStepper
              value={quantity}
              onChange={setQuantity}
              min={1}
              max={soldOut ? 1 : product.stock}
              disabled={soldOut}
              label={t('product.quantity')}
            />
            <button
              type="button"
              onClick={handleAddToBag}
              disabled={soldOut}
              className="btn-dark min-w-[170px] flex-1"
            >
              {soldOut ? t('common.outOfStock') : t('common.addToCart')}
            </button>
            <button
              type="button"
              onClick={() => {
                const added = wishlist.toggle(product.id);
                push(added ? t('product.wishlistAdded') : t('product.wishlistRemoved'), { tone: added ? 'success' : 'info' });
              }}
              aria-pressed={wished}
              aria-label={wished ? t('common.inWishlist') : t('common.addToWishlist')}
              className={`flex h-11 w-12 items-center justify-center border transition-colors duration-200 ${
                wished ? 'border-sale text-sale' : 'border-ink/25 text-ink hover:border-ink'
              }`}
            >
              <HeartIcon filled={wished} className="h-5 w-5" />
            </button>
          </div>

          <div className="mt-6 grid gap-2.5 border-t border-ink/10 pt-5 text-[11px] text-ink-soft sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <TruckIcon className="h-4 w-4 shrink-0 text-bronze" />
              {t('product.freeDelivery')}
            </p>
            <p className="flex items-center gap-2">
              <RefreshIcon className="h-4 w-4 shrink-0 text-bronze" />
              {t('product.easyReturns')}
            </p>
            <p className="flex items-center gap-2">
              <ShieldIcon className="h-4 w-4 shrink-0 text-bronze" />
              {t('product.authentic')}
            </p>
          </div>

          <div className="mt-7 border-t border-ink/10 pt-5">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {[
                { id: 'description', label: t('product.description') },
                { id: 'details', label: t('product.details') },
                { id: 'shipping', label: t('product.shipping') },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`pb-1 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 ${
                    tab === item.id ? 'border-b border-ink text-ink' : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="mt-4 text-[12px] leading-relaxed text-ink-soft">
              {tab === 'description' && <p>{pick(product, 'description')}</p>}
              {tab === 'details' && (
                <ul className="space-y-1.5">
                  <li>
                    <span className="font-medium text-ink">{t('product.material')}:</span> {pick(product, 'material')}
                  </li>
                  <li>
                    <span className="font-medium text-ink">{t('common.size')}:</span> {product.sizes.join(', ')}
                  </li>
                  <li>
                    <span className="font-medium text-ink">{t('common.colour')}:</span>{' '}
                    {product.colors.map((color) => color[`name_${lang}`] ?? color.name_en).join(', ')}
                  </li>
                  <li>
                    <span className="font-medium text-ink">{t('product.care')}:</span> {t('product.careText')}
                  </li>
                </ul>
              )}
              {tab === 'shipping' && (
                <div className="space-y-2">
                  <p className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    {t('product.shippingText')}
                  </p>
                  <p className="flex items-start gap-2">
                    <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                    {t('product.returnsText')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related products */}
      {related.length > 0 && (
        <section className="container-x mt-20">
          <Reveal>
            <SectionHeading
              eyebrow={t('product.relatedSub')}
              title={t('product.relatedTitle')}
              actionLabel={t('common.viewAll')}
              actionTo={`/${product.category}`}
            />
          </Reveal>
          <Reveal className="mt-8">
            <ProductGrid products={related} />
          </Reveal>
        </section>
      )}
    </div>
  );
}
