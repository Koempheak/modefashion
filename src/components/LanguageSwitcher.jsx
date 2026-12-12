import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { ChevronDownIcon } from './Icons';

/** KM / EN switcher. Persists the choice through useLanguage → localStorage. */
export default function LanguageSwitcher({ tone = 'dark', className = '' }) {
  const { lang, setLang, languages, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleClick = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClick);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const current = languages.find((item) => item.code === lang) ?? languages[0];
  const toneClasses = tone === 'light' ? 'text-cream hover:text-white' : 'text-ink hover:text-bronze';

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t('nav.language')}
        className={`flex items-center gap-1.5 px-1 py-2 text-[11px] font-semibold uppercase tracking-widest2 transition-colors duration-200 ${toneClasses}`}
      >
        <span>{current.short}</span>
        <span className={`font-khmer text-[10px] font-normal normal-case tracking-normal opacity-70 ${lang === 'km' ? '' : 'hidden sm:inline'}`}>
          {lang === 'km' ? 'ខ្មែរ' : 'English'}
        </span>
        <ChevronDownIcon className={`h-3.5 w-3.5 transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <ul
          role="listbox"
          className="absolute right-0 top-full z-50 mt-1 w-40 animate-slide-down border border-ink/10 bg-cream py-1 shadow-soft"
        >
          {languages.map((item) => (
            <li key={item.code}>
              <button
                type="button"
                role="option"
                aria-selected={item.code === lang}
                onClick={() => {
                  setLang(item.code);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-xs transition-colors duration-150 hover:bg-sand ${
                  item.code === lang ? 'font-semibold text-ink' : 'text-ink-soft'
                }`}
              >
                <span className={item.code === 'km' ? 'font-khmer' : ''}>{item.label}</span>
                <span className="text-[10px] uppercase tracking-widest text-ink-muted">{item.code}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
