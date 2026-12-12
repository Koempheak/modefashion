import { useState } from 'react';
import Breadcrumbs from '../components/Breadcrumbs';
import { CheckIcon, ClockIcon, MailIcon, MapPinIcon, PhoneIcon } from '../components/Icons';
import navigation from '../data/navigation.json';
import { useLanguage } from '../hooks/useLanguage';
import { useToast } from '../hooks/useToast';
import { STORAGE_KEYS, readStorage, writeStorage } from '../utils/storage';
import { isNonEmpty, isValidEmail } from '../utils/validation';

const { social } = navigation;
const EMPTY_FORM = { name: '', email: '', phone: '', subject: '', message: '' };

export default function Contact() {
  const { t } = useLanguage();
  const { push } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!isNonEmpty(form.name)) next.name = t('checkout.requiredField');
    if (!isNonEmpty(form.email)) next.email = t('checkout.requiredField');
    else if (!isValidEmail(form.email)) next.email = t('checkout.invalidEmail');
    if (!isNonEmpty(form.message)) next.message = t('checkout.requiredField');
    setErrors(next);
    if (Object.keys(next).length > 0) {
      push(t('checkout.requiredField'), { tone: 'error' });
      return;
    }

    const messages = readStorage(STORAGE_KEYS.messages, []);
    const list = Array.isArray(messages) ? messages : [];
    list.unshift({ ...form, id: `msg-${Date.now()}`, created_at: new Date().toISOString() });
    writeStorage(STORAGE_KEYS.messages, list);
    setSent(true);
    setForm(EMPTY_FORM);
  };

  const stores = [
    { nameKey: 'contact.store1Name', addressKey: 'contact.store1Address', hoursKey: 'contact.store1Hours' },
    { nameKey: 'contact.store2Name', addressKey: 'contact.store2Address', hoursKey: 'contact.store2Hours' },
  ];

  const faqs = [
    { q: 'contact.faq1Q', a: 'contact.faq1A' },
    { q: 'contact.faq2Q', a: 'contact.faq2A' },
    { q: 'contact.faq3Q', a: 'contact.faq3A' },
  ];

  const fieldClass = (key) => `input ${errors[key] ? 'input-error' : ''}`;

  return (
    <div className="container-x py-10">
      <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('contact.title') }]} />

      <div className="mt-5 max-w-2xl">
        <p className="eyebrow text-bronze">{t('contact.eyebrow')}</p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl">{t('contact.title')}</h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{t('contact.lead')}</p>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.3fr_1fr]">
        <div>
          {sent ? (
            <div className="border border-success/30 bg-success/5 p-8 text-center">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
                <CheckIcon className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-display text-2xl">{t('contact.sentTitle')}</h2>
              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-ink-soft">{t('contact.sentText')}</p>
              <button type="button" onClick={() => setSent(false)} className="btn-dark mt-6">
                {t('contact.sendAnother')}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h2 className="font-display text-2xl">{t('contact.formTitle')}</h2>
              <p className="mt-1.5 text-[11px] text-ink-muted">{t('contact.formSub')}</p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="label">
                    {t('contact.name')}
                  </label>
                  <input
                    id="c-name"
                    value={form.name}
                    onChange={(event) => update('name', event.target.value)}
                    placeholder={t('contact.namePh')}
                    className={fieldClass('name')}
                    autoComplete="name"
                  />
                  {errors.name && <p className="field-error">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="c-email" className="label">
                    {t('contact.email')}
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    value={form.email}
                    onChange={(event) => update('email', event.target.value)}
                    placeholder={t('contact.emailPh')}
                    className={fieldClass('email')}
                    autoComplete="email"
                  />
                  {errors.email && <p className="field-error">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="c-phone" className="label">
                    {t('contact.phone')}{' '}
                    <span className="font-normal normal-case tracking-normal text-ink-muted">({t('common.optional')})</span>
                  </label>
                  <input
                    id="c-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(event) => update('phone', event.target.value)}
                    placeholder={t('contact.phonePh')}
                    className="input"
                    autoComplete="tel"
                  />
                </div>

                <div>
                  <label htmlFor="c-subject" className="label">
                    {t('contact.subject')}
                  </label>
                  <input
                    id="c-subject"
                    value={form.subject}
                    onChange={(event) => update('subject', event.target.value)}
                    placeholder={t('contact.subjectPh')}
                    className="input"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="c-message" className="label">
                    {t('contact.message')}
                  </label>
                  <textarea
                    id="c-message"
                    rows={5}
                    value={form.message}
                    onChange={(event) => update('message', event.target.value)}
                    placeholder={t('contact.messagePh')}
                    className={`${fieldClass('message')} resize-none`}
                  />
                  {errors.message && <p className="field-error">{errors.message}</p>}
                </div>
              </div>

              <button type="submit" className="btn-dark mt-6">
                {t('contact.send')}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-4">
          <div className="border border-ink/10 bg-white p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('contact.infoTitle')}</h2>
            <ul className="mt-4 space-y-4 text-[12px]">
              <li className="flex items-start gap-3">
                <PhoneIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <span>
                  <span className="block text-[10px] uppercase tracking-widest text-ink-muted">{t('contact.phoneLabel')}</span>
                  <a href="tel:+85512345678" className="hover:text-bronze">
                    +855 12 345 678
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MailIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <span>
                  <span className="block text-[10px] uppercase tracking-widest text-ink-muted">{t('contact.emailLabel')}</span>
                  <a href="mailto:hello@modefashion.demo" className="hover:text-bronze">
                    hello@modefashion.demo
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <span>
                  <span className="block text-[10px] uppercase tracking-widest text-ink-muted">{t('contact.addressLabel')}</span>
                  {t('contact.addressValue')}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <ClockIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
                <span>
                  <span className="block text-[10px] uppercase tracking-widest text-ink-muted">{t('contact.hoursLabel')}</span>
                  {t('contact.hoursValue')}
                </span>
              </li>
            </ul>

            <div className="mt-5 border-t border-ink/10 pt-4">
              <p className="text-[10px] uppercase tracking-widest text-ink-muted">{t('contact.follow')}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {social.map((item) => (
                  <a
                    key={item.id}
                    href={item.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="border border-ink/15 px-2.5 py-1 text-[10px] uppercase tracking-widest text-ink-soft transition-colors duration-200 hover:border-ink hover:text-ink"
                  >
                    {item.label_en}
                  </a>
                ))}
              </div>
            </div>
          </div>

          <div id="stores" className="border border-ink/10 bg-white p-6">
            <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('contact.storesTitle')}</h2>
            <div className="mt-4 space-y-5 text-[12px]">
              {stores.map((store) => (
                <div key={store.nameKey}>
                  <p className="font-medium text-ink">{t(store.nameKey)}</p>
                  <p className="mt-1 leading-relaxed text-ink-soft">{t(store.addressKey)}</p>
                  <p className="mt-1 text-[11px] text-ink-muted">{t(store.hoursKey)}</p>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <section className="mt-16 border-t border-ink/10 pt-10">
        <h2 className="font-display text-2xl">{t('contact.faqTitle')}</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {faqs.map((faq) => (
            <div key={faq.q} className="border border-ink/10 bg-white p-5">
              <p className="text-[13px] font-medium text-ink">{t(faq.q)}</p>
              <p className="mt-2 text-[12px] leading-relaxed text-ink-muted">{t(faq.a)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
