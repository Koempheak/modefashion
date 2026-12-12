import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import banners from '../data/banners.json';
import { useLanguage } from '../hooks/useLanguage';
import { useProducts } from '../hooks/useProducts';
import { sortProducts } from '../utils/productFilters';
import { ChevronLeftIcon, ChevronRightIcon, RefreshIcon, ShieldIcon, SparkleIcon, TruckIcon } from '../components/Icons';
import Newsletter from '../components/Newsletter';
import ProductGrid from '../components/ProductGrid';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import SectionHeading from '../components/SectionHeading';

const { hero: heroSlides, promo: promoBanners, editorial } = banners;

function Hero() {
  const { t, pick } = useLanguage();
  const [index, setIndex] = useState(0);
  const slide = heroSlides[index];

  useEffect(() => {
    const timer = setInterval(() => setIndex((prev) => (prev + 1) % heroSlides.length), 7000);
    return () => clearInterval(timer);
  }, []);

  const light = slide.theme !== 'dark';

  return (
    <section className="relative h-[76vh] max-h-[820px] min-h-[540px] w-full overflow-hidden bg-cream-dark">
      {heroSlides.map((item, position) => (
        <div
          key={item.id}
          className={`absolute inset-0 transition-opacity duration-1000 ${position === index ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden={position !== index}
        >
          <picture>
            <source media="(max-width: 640px)" srcSet={item.image_mobile} />
            <img
              src={item.image}
              alt={pick(item, 'title')}
              className={`h-full w-full object-cover transition-transform duration-[8000ms] ease-linear ${
                position === index ? 'scale-100' : 'scale-110'
              }`}
              loading={position === 0 ? 'eager' : 'lazy'}
              fetchpriority={position === 0 ? 'high' : undefined}
            />
          </picture>
          <div
            className={`absolute inset-0 ${
              item.theme === 'dark'
                ? 'bg-gradient-to-r from-ink/85 via-ink/50 to-ink/10'
                : 'bg-gradient-to-r from-cream via-cream/80 to-cream/10'
            }`}
          />
        </div>
      ))}

      <div className="container-x relative flex h-full items-center">
        <div key={slide.id} className={`max-w-xl ${light ? 'text-ink' : 'text-cream'}`}>
          <p className={`eyebrow animate-fade-up ${light ? 'text-bronze' : 'text-cream/60'}`}>{pick(slide, 'eyebrow')}</p>
          <h1 className="mt-4 animate-fade-up font-display text-[34px] leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
            {pick(slide, 'title')}
          </h1>
          <p className={`mt-5 max-w-md animate-fade-up text-sm leading-relaxed ${light ? 'text-ink-soft' : 'text-cream/75'}`}>
            {pick(slide, 'subtitle')}
          </p>
          <div className="mt-8 flex animate-fade-up flex-wrap gap-3">
            <Link to={slide.cta_to} className={light ? 'btn-dark' : 'btn-cream'}>
              {pick(slide, 'cta')}
            </Link>
            <Link
              to={slide.secondary_cta_to}
              className={`btn ${
                light
                  ? 'border-ink/30 text-ink hover:bg-ink hover:text-cream'
                  : 'border-cream/40 text-cream hover:bg-cream hover:text-ink'
              }`}
            >
              {pick(slide, 'secondary_cta')}
            </Link>
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-6">
        <div className="container-x flex items-center justify-between">
          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {heroSlides.map((item, position) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={position === index}
                aria-label={pick(item, 'eyebrow')}
                onClick={() => setIndex(position)}
                className={`h-1 transition-all duration-300 ${
                  position === index ? 'w-10 bg-bronze' : 'w-5 bg-ink/25 hover:bg-ink/50'
                } ${light ? '' : 'bg-cream/40 hover:bg-cream'}`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)}
              aria-label={t('common.previous')}
              className={`flex h-9 w-9 items-center justify-center border transition-colors duration-200 ${
                light ? 'border-ink/25 text-ink hover:bg-ink hover:text-cream' : 'border-cream/40 text-cream hover:bg-cream hover:text-ink'
              }`}
            >
              <ChevronLeftIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((prev) => (prev + 1) % heroSlides.length)}
              aria-label={t('common.next')}
              className={`flex h-9 w-9 items-center justify-center border transition-colors duration-200 ${
                light ? 'border-ink/25 text-ink hover:bg-ink hover:text-cream' : 'border-cream/40 text-cream hover:bg-cream hover:text-ink'
              }`}
            >
              <ChevronRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const { t, pick } = useLanguage();
  const { products, categories } = useProducts();

  const newArrivals = useMemo(() => sortProducts(products, 'newest').filter((item) => item.is_new).slice(0, 8), [products]);
  const bestSellers = useMemo(() => sortProducts(products.filter((item) => item.is_best_seller), 'best').slice(0, 8), [products]);
  const saleProducts = useMemo(() => sortProducts(products.filter((item) => item.is_sale), 'newest').slice(0, 4), [products]);
  const menProducts = useMemo(() => sortProducts(products.filter((item) => item.category === 'men'), 'newest').slice(0, 4), [products]);
  const womenProducts = useMemo(() => sortProducts(products.filter((item) => item.category === 'women'), 'newest').slice(0, 4), [products]);
  const accessoryProducts = useMemo(
    () => sortProducts(products.filter((item) => item.category === 'accessories'), 'newest').slice(0, 4),
    [products],
  );

  const valueItems = [
    { key: 'shipping', icon: TruckIcon },
    { key: 'returns', icon: RefreshIcon },
    { key: 'support', icon: SparkleIcon },
    { key: 'secure', icon: ShieldIcon },
  ];

  return (
    <div>
      <Hero />

      {/* Service values */}
      <section className="border-b border-ink/10 bg-cream">
        <div className="container-x grid grid-cols-2 gap-x-6 gap-y-7 py-8 lg:grid-cols-4">
          {valueItems.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.key} className="flex items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-bronze" />
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-widest2 text-ink">
                    {t(`home.values.${item.key}.title`)}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{t(`home.values.${item.key}.text`)}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Category tiles */}
      <section className="container-x pt-16 lg:pt-20">
        <Reveal>
          <SectionHeading
            eyebrow="Collections"
            title={t('home.categoryTitle')}
            subtitle={t('home.categorySub')}
            actionLabel={t('common.viewAll')}
            actionTo="/shop"
          />
        </Reveal>

        <div className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
          {categories.map((category, position) => (
            <Reveal key={category.id} delay={position * 80}>
              <Link
                to={`/${category.slug}`}
                className="group relative block overflow-hidden bg-sand"
                aria-label={pick(category, 'name')}
              >
                <SafeImage
                  src={category.image}
                  alt={pick(category, 'name')}
                  wrapperClassName="relative aspect-[4/5] w-full sm:aspect-[3/4]"
                  className="h-full w-full object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/10 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-cream sm:p-6">
                  <span>
                    <span className="block font-display text-2xl leading-tight">{pick(category, 'name')}</span>
                    <span className="mt-1 block max-w-[24ch] text-[11px] leading-relaxed text-cream/75">
                      {pick(category, 'tagline')}
                    </span>
                  </span>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/40 transition-colors duration-300 group-hover:bg-cream group-hover:text-ink">
                    <ChevronRightIcon className="h-4 w-4" />
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* New arrivals */}
      <section className="container-x pt-16 lg:pt-20">
        <Reveal>
          <SectionHeading
            eyebrow={t('home.shopAll')}
            title={t('home.newArrivalsTitle')}
            subtitle={t('home.newArrivalsSub')}
            actionLabel={t('common.viewAll')}
            actionTo="/shop?sort=newest"
          />
        </Reveal>
        <Reveal className="mt-8">
          <ProductGrid products={newArrivals} />
        </Reveal>
      </section>

      {/* Wide promo */}
      <section className="container-x pt-16 lg:pt-20">
        <Reveal className="grid items-stretch gap-0 border border-ink/10 bg-white lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <p className="eyebrow text-bronze">{pick(promoBanners[0], 'eyebrow')}</p>
            <h2 className="mt-4 font-display text-3xl leading-tight sm:text-4xl">{pick(promoBanners[0], 'title')}</h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">{pick(promoBanners[0], 'subtitle')}</p>
            <Link to={promoBanners[0].to} className="btn-dark mt-8 w-fit">
              {pick(promoBanners[0], 'cta')}
            </Link>
          </div>
          <SafeImage
            src={promoBanners[0].image}
            alt={pick(promoBanners[0], 'title')}
            wrapperClassName="relative min-h-[280px] w-full lg:min-h-full"
            className="h-full w-full object-cover"
          />
        </Reveal>
      </section>

      {/* Dual promo */}
      <section className="container-x mt-4 grid gap-4 pt-4 md:grid-cols-2">
        {promoBanners.slice(1).map((promo, position) => (
          <Reveal key={promo.id} delay={position * 90}>
            <Link to={promo.to} className="group relative block overflow-hidden">
              <SafeImage
                src={promo.image}
                alt={pick(promo, 'title')}
                wrapperClassName="relative aspect-[16/11] w-full"
                className="h-full w-full object-cover transition-transform duration-[900ms] ease-smooth group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-ink/35 transition-colors duration-500 group-hover:bg-ink/45" />
              <span className="absolute inset-0 flex flex-col justify-center p-7 text-cream sm:p-10">
                <span className="eyebrow text-cream/70">{pick(promo, 'eyebrow')}</span>
                <span className="mt-3 max-w-[18ch] font-display text-2xl leading-tight sm:text-3xl">{pick(promo, 'title')}</span>
                <span className="mt-3 max-w-[34ch] text-[11px] leading-relaxed text-cream/75">{pick(promo, 'subtitle')}</span>
                <span className="mt-6 inline-flex w-fit items-center gap-2 border-b border-cream/40 pb-1 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-300 group-hover:border-cream">
                  {pick(promo, 'cta')}
                  <ChevronRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </span>
            </Link>
          </Reveal>
        ))}
      </section>

      <Shelf title={t('home.bestSellersTitle')} subtitle={t('home.bestSellersSub')} actionTo="/shop?tag=best" products={bestSellers} />

      <Shelf title={t('home.womenTitle')} subtitle={t('home.womenSub')} actionTo="/women" products={womenProducts} />

      <Shelf title={t('home.menTitle')} subtitle={t('home.menSub')} actionTo="/men" products={menProducts} />

      <Shelf
        title={t('home.accessoriesTitle')}
        subtitle={t('home.accessoriesSub')}
        actionTo="/accessories"
        products={accessoryProducts}
      />

      {/* Sale */}
      <section className="mt-4 border-y border-ink/10 bg-cream-dark/70 py-16 lg:py-20">
        <div className="container-x">
          <Reveal>
            <SectionHeading
              eyebrow={t('common.sale')}
              title={t('home.saleTitle')}
              subtitle={t('home.saleSub')}
              actionLabel={t('common.viewAll')}
              actionTo="/shop?tag=sale"
            />
          </Reveal>
          <Reveal className="mt-8">
            <ProductGrid products={saleProducts} />
          </Reveal>
        </div>
      </section>

      {/* Editorial */}
      <section className="container-x pt-16 lg:pt-20">
        <Reveal className="grid items-center gap-8 border border-ink/10 bg-white lg:grid-cols-2">
          <SafeImage
            src={editorial.image}
            alt={pick(editorial, 'title')}
            wrapperClassName="relative aspect-[16/11] w-full lg:aspect-auto lg:h-full lg:min-h-[380px]"
            className="h-full w-full object-cover"
          />
          <div className="p-8 sm:p-12">
            <p className="eyebrow text-bronze">{pick(editorial, 'eyebrow')}</p>
            <h2 className="mt-4 font-display text-3xl leading-tight">{pick(editorial, 'title')}</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-muted">{pick(editorial, 'body')}</p>
            <Link
              to={editorial.to}
              className="group mt-7 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-300 hover:border-ink hover:text-bronze"
            >
              {pick(editorial, 'cta')}
              <ChevronRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </Reveal>
      </section>

      {/* Newsletter */}
      <section className="container-x pt-16 lg:pt-20">
        <Reveal className="border border-ink/10 bg-cream-dark/50 px-6 py-12 text-center sm:px-12 lg:py-16">
          <p className="eyebrow text-bronze">MODE</p>
          <h2 className="mx-auto mt-3 max-w-xl font-display text-3xl leading-tight sm:text-4xl">{t('home.newsletterTitle')}</h2>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">{t('home.newsletterSub')}</p>
          <Newsletter className="mx-auto mt-8 max-w-md text-left" />
        </Reveal>
      </section>
    </div>
  );
}

/** Reusable homepage shelf (heading + 4-up product row). */
function Shelf({ title, subtitle, actionTo, products }) {
  const { t } = useLanguage();
  return (
    <section className="container-x pt-16 lg:pt-20">
      <Reveal>
        <SectionHeading title={title} subtitle={subtitle} actionLabel={t('common.viewAll')} actionTo={actionTo} />
      </Reveal>
      <Reveal className="mt-8">
        <ProductGrid products={products} />
      </Reveal>
    </section>
  );
}

