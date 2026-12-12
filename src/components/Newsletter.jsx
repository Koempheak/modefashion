import { useState } from 'react';
import { useLanguage } from '../hooks/useLanguage';
import { STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';
import { isValidEmail } from '../utils/validation';
import { CheckIcon } from './Icons';

/** Newsletter signup — stored locally, no server involved. */
export default function Newsletter({ tone = 'dark', className = '' }) {
  const { t } = useLanguage();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle'); // idle | error | success

  const submit = (event) => {
    event.preventDefault();
    if (!isValidEmail(email)) {
      setStatus('error');
      return;
    }
    const list = readStorage(STORAGE_KEYS.newsletter, []);
    const next = Array.isArray(list) ? list : [];
    if (!next.includes(email.trim().toLowerCase())) next.push(email.trim().toLowerCase());
    writeStorage(STORAGE_KEYS.newsletter, next);
    setEmail('');
    setStatus('success');
  };

  const isLight = tone === 'light';

  return (
    <div className={className}>
      <form onSubmit={submit} className="mt-6" noValidate>
        <div
          className={`flex items-stretch border-b transition-colors duration-200 ${
            isLight ? 'border-cream/30 focus-within:border-cream' : 'border-ink/25 focus-within:border-ink'
          } ${status === 'error' ? 'border-sale' : ''}`}
        >
          <input
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (status !== 'idle') setStatus('idle');
            }}
            placeholder={t('home.newsletterPlaceholder')}
            aria-label={t('home.newsletterPlaceholder')}
            className={`w-full bg-transparent py-3 text-sm focus:outline-none ${
              isLight ? 'text-cream placeholder:text-cream/50' : 'text-ink placeholder:text-ink-muted/70'
            }`}
          />
          <button
            type="submit"
            className={`shrink-0 px-1 text-[10px] font-semibold uppercase tracking-widest2 transition-colors duration-200 ${
              isLight ? 'text-cream hover:text-bronze-light' : 'text-ink hover:text-bronze'
            }`}
          >
            {t('home.newsletterCta')}
          </button>
        </div>
      </form>

      {status === 'error' && <p className="mt-2 text-[11px] font-medium text-sale">{t('checkout.invalidEmail')}</p>}
      {status === 'success' && (
        <p className={`mt-2 flex items-center gap-1.5 text-[11px] font-medium ${isLight ? 'text-cream' : 'text-success'}`}>
          <CheckIcon className="h-3.5 w-3.5" />
          {t('home.newsletterSuccess')}
        </p>
      )}
      <p className={`mt-2 text-[10px] leading-relaxed ${isLight ? 'text-cream/50' : 'text-ink-muted'}`}>{t('home.newsletterNote')}</p>
    </div>
  );
}
