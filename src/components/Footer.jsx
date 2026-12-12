import { Link } from 'react-router-dom';
import navigation from '../data/navigation.json';
import { useLanguage } from '../hooks/useLanguage';
import { ArrowUpIcon, MailIcon, MapPinIcon, PhoneIcon, SOCIAL_ICONS } from './Icons';
import Newsletter from './Newsletter';

const { footer, social } = navigation;

export default function Footer() {
  const { t, pick } = useLanguage();
  const year = new Date().getFullYear();

  return (
    <footer className="mt-20 bg-ink text-cream">
      <div className="container-x py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_2fr]">
          <div>
            <p className="font-display text-2xl tracking-[0.32em]">MODE</p>
            <p className="mt-1 text-[9px] uppercase tracking-[0.42em] text-cream/50">Fashion · Phnom Penh</p>
            <h3 className="mt-8 font-display text-2xl leading-snug text-cream">{t('footer.newsletterTitle')}</h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-cream/60">{t('footer.newsletterText')}</p>
            <Newsletter tone="light" className="max-w-sm" />

            <div className="mt-6 flex items-center gap-3">
              {social.map((item) => {
                const Icon = SOCIAL_ICONS[item.icon];
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label={item.label_en}
                    className="flex h-9 w-9 items-center justify-center border border-cream/20 text-cream/70 transition-colors duration-200 hover:border-cream hover:text-cream"
                  >
                    {Icon ? <Icon className="h-4 w-4" /> : item.label_en}
                  </a>
                );
              })}
            </div>
          </div>

          <div className="grid gap-10 sm:grid-cols-3">
            {footer.map((column) => (
              <div key={column.id}>
                <p className="text-[10px] font-semibold uppercase tracking-widest2 text-cream/50">{pick(column, 'title')}</p>
                <ul className="mt-4 space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.to + link.label_en}>
                      <Link
                        to={link.to}
                        className="text-[12px] text-cream/70 transition-colors duration-200 hover:text-cream"
                      >
                        {pick(link, 'label')}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 border-t border-cream/15 pt-8 sm:grid-cols-3">
          <p className="flex items-start gap-2.5 text-[12px] leading-relaxed text-cream/60">
            <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze-light" />
            {t('footer.address')}
          </p>
          <a href="tel:+85512345678" className="flex items-start gap-2.5 text-[12px] text-cream/60 transition-colors duration-200 hover:text-cream">
            <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze-light" />
            +855 12 345 678
          </a>
          <a
            href="mailto:hello@modefashion.demo"
            className="flex items-start gap-2.5 text-[12px] text-cream/60 transition-colors duration-200 hover:text-cream"
          >
            <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze-light" />
            hello@modefashion.demo
          </a>
        </div>

        <div className="mt-8 flex flex-col gap-5 border-t border-cream/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] leading-relaxed text-cream/45">
            © {year} {t('footer.company')} {t('footer.rights')} · {t('footer.demoNote')}
          </p>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-widest2 text-cream/45">
              {['VISA', 'Mastercard', 'ABA Pay', 'COD'].map((method) => (
                <span key={method} className="border border-cream/20 px-2 py-1">
                  {method}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex h-9 w-9 items-center justify-center border border-cream/20 text-cream/60 transition-colors duration-200 hover:border-cream hover:text-cream"
              aria-label={t('footer.backToTop')}
            >
              <ArrowUpIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
