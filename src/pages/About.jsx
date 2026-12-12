import { Link } from 'react-router-dom';
import { ArrowRightIcon, MapPinIcon, ShieldIcon, SparkleIcon, TruckIcon } from '../components/Icons';
import Reveal from '../components/Reveal';
import SafeImage from '../components/SafeImage';
import { useLanguage } from '../hooks/useLanguage';

const HERO_IMAGE = 'https://images.unsplash.com/photo-1487222477894-8943e31ef7b2?auto=format&fit=crop&w=1600&q=80';
const STUDIO_IMAGE = 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1400&q=80';
const JOURNAL_IMAGE = 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?auto=format&fit=crop&w=1400&q=80';

export default function About() {
  const { t } = useLanguage();

  const values = [
    { titleKey: 'about.v1Title', textKey: 'about.v1Text', icon: SparkleIcon },
    { titleKey: 'about.v2Title', textKey: 'about.v2Text', icon: ShieldIcon },
    { titleKey: 'about.v3Title', textKey: 'about.v3Text', icon: TruckIcon },
  ];

  const stats = [
    { value: '2019', key: 'about.statsYears' },
    { value: '24k+', key: 'about.statsCustomers' },
    { value: '2', key: 'about.statsStores' },
    { value: '120', key: 'about.statsPieces' },
  ];

  return (
    <div>
      <section className="relative isolate overflow-hidden">
        <SafeImage
          src={HERO_IMAGE}
          alt={t('about.title')}
          wrapperClassName="absolute inset-0"
          className="h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 via-ink/45 to-transparent" />
        <div className="container-x relative flex min-h-[320px] flex-col justify-center py-16 text-cream sm:min-h-[420px]">
          <p className="eyebrow text-cream/60">{t('about.eyebrow')}</p>
          <h1 className="mt-4 max-w-2xl font-display text-3xl leading-[1.1] sm:text-5xl">{t('about.title')}</h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-cream/75">{t('about.lead')}</p>
        </div>
      </section>

      <section className="border-b border-ink/10 bg-cream">
        <div className="container-x grid grid-cols-2 gap-6 py-10 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.key}>
              <p className="font-display text-3xl">{stat.value}</p>
              <p className="mt-1 text-[10px] uppercase tracking-widest2 text-ink-muted">{t(stat.key)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x pt-16 lg:pt-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <p className="eyebrow text-bronze">{t('about.eyebrow')}</p>
            <h2 className="mt-3 font-display text-3xl leading-tight sm:text-4xl">{t('about.storyTitle')}</h2>
            <p className="mt-5 text-sm leading-relaxed text-ink-soft">{t('about.storyP1')}</p>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">{t('about.storyP2')}</p>
            <Link
              to="/shop"
              className="group mt-7 inline-flex items-center gap-2 border-b border-ink/25 pb-1 text-[10px] font-semibold uppercase tracking-widest2 hover:border-ink hover:text-bronze"
            >
              {t('home.shopAll')}
              <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </Reveal>
          <Reveal delay={100}>
            <SafeImage
              src={STUDIO_IMAGE}
              alt={t('about.storyTitle')}
              wrapperClassName="relative aspect-[4/3] w-full"
              className="h-full w-full object-cover"
            />
          </Reveal>
        </div>
      </section>

      <section className="container-x pt-16 lg:pt-20">
        <Reveal>
          <h2 className="font-display text-3xl leading-tight sm:text-4xl">{t('about.valuesTitle')}</h2>
        </Reveal>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Reveal key={value.titleKey} delay={index * 80} className="border border-ink/10 bg-white p-6">
                <Icon className="h-5 w-5 text-bronze" />
                <h3 className="mt-4 font-display text-xl">{t(value.titleKey)}</h3>
                <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{t(value.textKey)}</p>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="sustainability" className="container-x pt-16 lg:pt-20">
        <Reveal className="grid gap-8 border border-ink/10 bg-white p-8 sm:p-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow text-bronze">MODE</p>
            <h2 className="mt-3 font-display text-3xl leading-tight">{t('about.sustainabilityTitle')}</h2>
          </div>
          <p className="text-sm leading-relaxed text-ink-soft">{t('about.sustainabilityText')}</p>
        </Reveal>
      </section>

      <section id="journal" className="container-x pt-16 lg:pt-20">
        <Reveal className="grid items-center gap-8 lg:grid-cols-2">
          <SafeImage
            src={JOURNAL_IMAGE}
            alt={t('about.journalTitle')}
            wrapperClassName="relative aspect-[16/11] w-full"
            className="h-full w-full object-cover"
          />
          <div>
            <p className="eyebrow text-bronze">{t('about.journalTitle')}</p>
            <h2 className="mt-3 font-display text-2xl leading-tight sm:text-3xl">{t('about.storyTitle')}</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink-soft">{t('about.journalText')}</p>
          </div>
        </Reveal>
      </section>

      <section className="container-x pt-16 lg:pt-20">
        <Reveal className="flex flex-col items-start justify-between gap-6 border border-ink/10 bg-cream-dark/50 p-8 sm:flex-row sm:items-center sm:p-10">
          <div>
            <p className="eyebrow flex items-center gap-2 text-bronze">
              <MapPinIcon className="h-4 w-4" />
              Phnom Penh
            </p>
            <h2 className="mt-2 font-display text-2xl">{t('about.visitTitle')}</h2>
            <p className="mt-2 text-sm text-ink-muted">{t('about.visitText')}</p>
          </div>
          <Link to="/contact" className="btn-dark shrink-0">
            {t('about.visitCta')}
          </Link>
        </Reveal>
        <p className="mt-6 text-center text-[10px] leading-relaxed text-ink-muted">{t('about.note')}</p>
      </section>
    </div>
  );
}
