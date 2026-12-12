import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import navigation from '../data/navigation.json';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useWishlist } from '../hooks/useWishlist';
import { BagIcon, ChevronDownIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from './Icons';
import LanguageSwitcher from './LanguageSwitcher';
import Logo from './Logo';
import SearchBar from './SearchBar';
import SafeImage from './SafeImage';

const { announcements, main: mainNav, account: accountLinks, social } = navigation;

export default function Header() {
  const { t, pick } = useLanguage();
  const { itemCount, openCart } = useCart();
  const { count: wishlistCount } = useWishlist();
  const location = useLocation();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [openMega, setOpenMega] = useState(null);
  const [openMobileGroup, setOpenMobileGroup] = useState(null);
  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % announcements.length);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
    setIsSearchOpen(false);
    setOpenMega(null);
    setOpenMobileGroup(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isMenuOpen]);

  const announcement = announcements[announcementIndex] ?? announcements[0];
  const activeMega = useMemo(() => mainNav.find((item) => item.id === openMega && item.mega), [openMega]);

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/';
    if (to.includes('?')) return false;
    return location.pathname === to;
  };

  return (
    <header className="sticky top-0 z-[90] w-full">
      {/* Announcement bar */}
      <div className="bg-ink text-cream">
        <div className="container-x flex h-9 items-center justify-between gap-4">
          <p key={announcement.id} className="animate-fade-in truncate text-[10px] tracking-wide sm:text-[11px]">
            {pick(announcement, 'text')}
          </p>
          <div className="hidden shrink-0 items-center gap-5 sm:flex">
            <Link to="/my-orders" className="text-[10px] uppercase tracking-widest2 transition-colors duration-200 hover:text-bronze-light">
              {t('nav.account')}
            </Link>
            <Link to="/admin" className="text-[10px] uppercase tracking-widest2 transition-colors duration-200 hover:text-bronze-light">
              {t('common.demoLink')}
            </Link>
          </div>
        </div>
      </div>

      <div
        className={`relative border-b transition-all duration-300 ${
          scrolled ? 'border-ink/10 bg-cream/95 shadow-[0_10px_30px_-24px_rgba(17,17,16,0.5)] backdrop-blur' : 'border-transparent bg-cream'
        }`}
        onMouseLeave={() => setOpenMega(null)}
      >
        <div className={`container-x flex items-center justify-between gap-4 transition-all duration-300 ${scrolled ? 'py-2.5' : 'py-3.5'}`}>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => setIsMenuOpen(true)} aria-label={t('nav.openMenu')} className="icon-btn lg:hidden">
              <MenuIcon className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          <nav aria-label="Main" className="hidden lg:flex lg:items-center lg:gap-6 xl:gap-8">
            {mainNav.map((item) => {
              const label = pick(item, 'label');
              return item.mega ? (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setOpenMega(item.id)}
                  onFocus={() => setOpenMega(item.id)}
                  onClick={() => setOpenMega((prev) => (prev === item.id ? null : item.id))}
                  aria-expanded={openMega === item.id}
                  className={`flex items-center gap-1 py-2 text-[11px] font-medium uppercase tracking-widest2 transition-colors duration-200 ${
                    openMega === item.id ? 'text-bronze' : isActive(item.to) ? 'text-ink' : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {label}
                  <ChevronDownIcon className={`h-3 w-3 transition-transform duration-200 ${openMega === item.id ? 'rotate-180' : ''}`} />
                </button>
              ) : (
                <Link
                  key={item.id}
                  to={item.to}
                  onMouseEnter={() => setOpenMega(null)}
                  className={`py-2 text-[11px] font-medium uppercase tracking-widest2 transition-colors duration-200 ${
                    item.highlight
                      ? 'text-sale hover:text-sale/80'
                      : isActive(item.to)
                      ? 'text-ink underline underline-offset-8'
                      : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={() => setIsSearchOpen((prev) => !prev)}
              aria-label={t('common.search')}
              aria-expanded={isSearchOpen}
              className="icon-btn"
            >
              <SearchIcon className="h-[18px] w-[18px]" />
            </button>

            <div className="hidden lg:block">
              <LanguageSwitcher />
            </div>

            <Link to="/my-orders" aria-label={t('nav.account')} className="icon-btn hidden sm:inline-flex">
              <UserIcon className="h-[18px] w-[18px]" />
            </Link>

            <Link to="/wishlist" aria-label={t('nav.wishlist')} className="icon-btn">
              <HeartIcon className="h-[18px] w-[18px]" />
              {wishlistCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-semibold text-cream">
                  {wishlistCount}
                </span>
              )}
            </Link>

            <button type="button" onClick={openCart} aria-label={t('nav.cart')} className="icon-btn">
              <BagIcon className="h-[18px] w-[18px]" />
              {itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-ink px-1 text-[9px] font-semibold text-cream">
                  {itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
        {activeMega && (
          <div className="absolute inset-x-0 top-full z-40 hidden border-y border-ink/10 bg-cream shadow-soft animate-slide-down lg:block">
            <div className="container-x grid grid-cols-[1fr_1fr_1.1fr] gap-10 py-10">
              {activeMega.mega.groups.map((group) => (
                <div key={group.title_en}>
                  <p className="eyebrow text-bronze">{pick(group, 'title')}</p>
                  <ul className="mt-4 space-y-2.5">
                    {group.links.map((link) => (
                      <li key={link.to + link.label_en}>
                        <Link to={link.to} className="text-[13px] text-ink-soft transition-colors duration-200 hover:text-ink">
                          {pick(link, 'label')}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <Link to={activeMega.to} className="group relative block overflow-hidden">
                <SafeImage
                  src={activeMega.mega.image}
                  alt={pick(activeMega.mega, 'caption')}
                  wrapperClassName="relative aspect-[4/3] w-full"
                  className="h-full w-full object-cover transition-transform duration-700 ease-smooth group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/70 to-transparent px-5 pb-5 pt-12 text-cream">
                  <span className="block font-display text-lg">{pick(activeMega.mega, 'caption')}</span>
                  <span className="mt-1 block text-[10px] uppercase tracking-widest2 text-cream/80">{t('common.viewAll')}</span>
                </span>
              </Link>
            </div>
          </div>
        )}

        {isSearchOpen && (
          <div className="border-t border-ink/10 bg-cream">
            <div className="container-x py-4">
              <SearchBar variant="page" autoFocus onClose={() => setIsSearchOpen(false)} />
            </div>
          </div>
        )}
      </div>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[115] lg:hidden" role="dialog" aria-modal="true" aria-label={t('nav.menu')}>
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={() => setIsMenuOpen(false)}
            className="absolute inset-0 animate-fade-in bg-ink/45"
          />
          <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-cream animate-slide-in-left">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <Logo compact onClick={() => setIsMenuOpen(false)} />
              <button
                type="button"
                onClick={() => setIsMenuOpen(false)}
                aria-label={t('nav.closeMenu')}
                className="flex h-9 w-9 items-center justify-center text-ink"
              >
                <CloseIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">
              <SearchBar variant="page" onClose={() => setIsMenuOpen(false)} className="mb-6" />

              <nav aria-label="Mobile" className="divide-y divide-ink/10">
                {mainNav.map((item) => (
                  <div key={item.id} className="py-1">
                    <div className="flex items-center justify-between">
                      <Link
                        to={item.to}
                        onClick={() => setIsMenuOpen(false)}
                        className={`flex-1 py-3 text-[13px] font-medium uppercase tracking-widest2 ${
                          item.highlight ? 'text-sale' : 'text-ink'
                        }`}
                      >
                        {pick(item, 'label')}
                      </Link>
                      {item.mega && (
                        <button
                          type="button"
                          aria-label={pick(item, 'label')}
                          aria-expanded={openMobileGroup === item.id}
                          onClick={() => setOpenMobileGroup((prev) => (prev === item.id ? null : item.id))}
                          className="p-2 text-ink-muted"
                        >
                          <ChevronDownIcon
                            className={`h-4 w-4 transition-transform duration-200 ${openMobileGroup === item.id ? 'rotate-180' : ''}`}
                          />
                        </button>
                      )}
                    </div>
                    {item.mega && openMobileGroup === item.id && (
                      <div className="pb-4 pl-1">
                        {item.mega.groups.map((group) => (
                          <div key={group.title_en} className="mt-3">
                            <p className="eyebrow text-bronze">{pick(group, 'title')}</p>
                            <ul className="mt-2 space-y-2">
                              {group.links.map((link) => (
                                <li key={link.to + link.label_en}>
                                  <Link
                                    to={link.to}
                                    onClick={() => setIsMenuOpen(false)}
                                    className="text-[12px] text-ink-soft transition-colors duration-200 hover:text-ink"
                                  >
                                    {pick(link, 'label')}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>

              <div className="mt-8 border-t border-ink/10 pt-5">
                <p className="eyebrow mb-3 text-ink-muted">{t('nav.clientCare')}</p>
                <ul className="space-y-2.5">
                  {accountLinks.map((link) => (
                    <li key={link.id}>
                      <Link
                        to={link.to}
                        onClick={() => setIsMenuOpen(false)}
                        className="text-[12px] text-ink-soft transition-colors duration-200 hover:text-ink"
                      >
                        {pick(link, 'label')}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-ink/10 pt-5">
                <LanguageSwitcher />
                <div className="flex items-center gap-3">
                  {social.map((item) => (
                    <a
                      key={item.id}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="text-[10px] uppercase tracking-widest2 text-ink-muted transition-colors duration-200 hover:text-ink"
                    >
                      {item.label_en}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
