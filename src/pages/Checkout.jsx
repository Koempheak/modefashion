import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Breadcrumbs from '../components/Breadcrumbs';
import EmptyState from '../components/EmptyState';
import { AlertIcon, CheckIcon } from '../components/Icons';
import SafeImage from '../components/SafeImage';
import provinces from '../data/provinces.json';
import { useCart } from '../hooks/useCart';
import { useLanguage } from '../hooks/useLanguage';
import { useOrders } from '../hooks/useOrders';
import { useToast } from '../hooks/useToast';
import { formatPrice } from '../utils/formatPrice';
import { isNonEmpty, isValidEmail, isValidPhone } from '../utils/validation';

const DELIVERY_OPTIONS = [
  { id: 'standard', fee: 4.5, labelKey: 'checkout.standard', timeKey: 'checkout.standardTime', priceKey: 'checkout.standardPrice' },
  { id: 'express', fee: 8, labelKey: 'checkout.express', timeKey: 'checkout.expressTime', priceKey: 'checkout.expressPrice' },
  { id: 'pickup', fee: 0, labelKey: 'checkout.pickup', timeKey: 'checkout.pickupTime', priceKey: null },
];

const PAYMENT_OPTIONS = [
  { id: 'cod', labelKey: 'checkout.cod', descKey: 'checkout.codDesc' },
  { id: 'aba', labelKey: 'checkout.aba', descKey: 'checkout.abaDesc' },
  { id: 'card', labelKey: 'checkout.card', descKey: 'checkout.cardDesc' },
];

const EMPTY_FORM = { name: '', phone: '', email: '', address: '', province: '', notes: '' };

export default function Checkout() {
  const { t, pick } = useLanguage();
  const { items, subtotal, clearCart } = useCart();
  const { createOrder } = useOrders();
  const { push } = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [delivery, setDelivery] = useState('standard');
  const [payment, setPayment] = useState('cod');
  const [submitting, setSubmitting] = useState(false);

  const selectedDelivery = DELIVERY_OPTIONS.find((option) => option.id === delivery) ?? DELIVERY_OPTIONS[0];
  const shippingFee = useMemo(() => {
    if (selectedDelivery.id === 'pickup') return 0;
    if (subtotal >= 99) return 0;
    return selectedDelivery.fee;
  }, [selectedDelivery, subtotal]);
  const total = Math.max(0, Math.round((subtotal + shippingFee) * 100) / 100);

  if (items.length === 0 && !submitting) {
    return (
      <div className="container-x py-16">
        <Breadcrumbs items={[{ label: t('nav.home'), to: '/' }, { label: t('checkout.title') }]} />
        <h1 className="mt-5 font-display text-3xl">{t('checkout.title')}</h1>
        <EmptyState
          className="mt-10"
          icon={AlertIcon}
          title={t('checkout.emptyCartTitle')}
          text={t('checkout.emptyCartText')}
          actionLabel={t('checkout.backToBag')}
          actionTo="/cart"
        />
      </div>
    );
  }

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  const validate = () => {
    const next = {};
    if (!isNonEmpty(form.name)) next.name = t('checkout.requiredField');
    if (!isNonEmpty(form.phone)) next.phone = t('checkout.requiredField');
    else if (!isValidPhone(form.phone)) next.phone = t('checkout.invalidPhone');
    if (!isNonEmpty(form.email)) next.email = t('checkout.requiredField');
    else if (!isValidEmail(form.email)) next.email = t('checkout.invalidEmail');
    if (!isNonEmpty(form.address)) next.address = t('checkout.requiredField');
    if (!isNonEmpty(form.province)) next.province = t('checkout.requiredField');
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      push(t('checkout.requiredField'), { tone: 'error' });
      return;
    }
    setSubmitting(true);
    window.setTimeout(() => {
      const order = createOrder({
        customer: {
          name: form.name.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          province: form.province,
          note: form.notes.trim(),
        },
        delivery_method: delivery,
        payment_method: payment,
        items,
        subtotal,
        shipping: shippingFee,
        discount: 0,
        total,
      });
      clearCart();
      navigate(`/order-confirmation/${order.code}`);
    }, 550);
  };

  const fieldClass = (key) => `input ${errors[key] ? 'input-error' : ''}`;

  return (
    <div className="container-x py-10">
      <Breadcrumbs
        items={[
          { label: t('nav.home'), to: '/' },
          { label: t('cart.title'), to: '/cart' },
          { label: t('checkout.title') },
        ]}
      />
      <h1 className="mt-5 font-display text-3xl sm:text-4xl">{t('checkout.title')}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{t('checkout.subtitle')}</p>

      <div className="mt-4 flex items-start gap-2.5 border border-bronze/30 bg-bronze/5 px-4 py-3 text-[11px] leading-relaxed text-ink-soft">
        <AlertIcon className="mt-0.5 h-4 w-4 shrink-0 text-bronze" />
        {t('checkout.demoNotice')}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1.35fr_1fr]">
        <form id="checkout-form" onSubmit={handleSubmit} noValidate className="space-y-9">
          {/* Contact */}
          <section>
            <h2 className="flex items-center gap-3 font-display text-xl">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] text-cream">1</span>
              {t('checkout.contactTitle')}
            </h2>
            <p className="mt-1.5 text-[11px] text-ink-muted">{t('checkout.contactSub')}</p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="name" className="label">
                  {t('checkout.fullName')}
                </label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  placeholder={t('checkout.fullNamePh')}
                  className={fieldClass('name')}
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
                {errors.name && <p className="field-error">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="phone" className="label">
                  {t('checkout.phone')}
                </label>
                <input
                  id="phone"
                  type="tel"
                  value={form.phone}
                  onChange={(event) => update('phone', event.target.value)}
                  placeholder={t('checkout.phonePh')}
                  className={fieldClass('phone')}
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
                {errors.phone && <p className="field-error">{errors.phone}</p>}
              </div>

              <div>
                <label htmlFor="email" className="label">
                  {t('checkout.email')}
                </label>
                <input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(event) => update('email', event.target.value)}
                  placeholder={t('checkout.emailPh')}
                  className={fieldClass('email')}
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
                {errors.email && <p className="field-error">{errors.email}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="address" className="label">
                  {t('checkout.address')}
                </label>
                <input
                  id="address"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  placeholder={t('checkout.addressPh')}
                  className={fieldClass('address')}
                  autoComplete="street-address"
                  aria-invalid={Boolean(errors.address)}
                />
                {errors.address && <p className="field-error">{errors.address}</p>}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="province" className="label">
                  {t('checkout.province')}
                </label>
                <select
                  id="province"
                  value={form.province}
                  onChange={(event) => update('province', event.target.value)}
                  className={fieldClass('province')}
                  aria-invalid={Boolean(errors.province)}
                >
                  <option value="">{t('checkout.provincePh')}</option>
                  {provinces.map((province) => (
                    <option key={province.code} value={province.name_en}>
                      {pick(province, 'name')}
                    </option>
                  ))}
                </select>
                {errors.province && <p className="field-error">{errors.province}</p>}
              </div>
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-3 font-display text-xl">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] text-cream">2</span>
              {t('checkout.deliveryTitle')}
            </h2>

            <div className="mt-5 grid gap-3">
              {DELIVERY_OPTIONS.map((option) => {
                const active = delivery === option.id;
                const fee = option.id === 'pickup' || subtotal >= 99 ? 0 : option.fee;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors duration-200 ${
                      active ? 'border-ink bg-white' : 'border-ink/15 bg-white/50 hover:border-ink/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="delivery"
                      value={option.id}
                      checked={active}
                      onChange={() => setDelivery(option.id)}
                      className="mt-1 h-4 w-4 accent-ink"
                    />
                    <span className="flex-1">
                      <span className="flex items-center justify-between gap-3">
                        <span className="text-[13px] font-medium text-ink">{t(option.labelKey)}</span>
                        <span className="text-[12px] font-semibold text-ink">
                          {fee === 0 ? t('common.free') : formatPrice(fee)}
                        </span>
                      </span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">{t(option.timeKey)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section>
            <h2 className="flex items-center gap-3 font-display text-xl">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-ink text-[11px] text-cream">3</span>
              {t('checkout.paymentTitle')}
            </h2>

            <div className="mt-5 grid gap-3">
              {PAYMENT_OPTIONS.map((option) => {
                const active = payment === option.id;
                return (
                  <label
                    key={option.id}
                    className={`flex cursor-pointer items-start gap-3 border p-4 transition-colors duration-200 ${
                      active ? 'border-ink bg-white' : 'border-ink/15 bg-white/50 hover:border-ink/40'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={option.id}
                      checked={active}
                      onChange={() => setPayment(option.id)}
                      className="mt-1 h-4 w-4 accent-ink"
                    />
                    <span className="flex-1">
                      <span className="block text-[13px] font-medium text-ink">{t(option.labelKey)}</span>
                      <span className="mt-0.5 block text-[11px] text-ink-muted">{t(option.descKey)}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </section>

          <section>
            <label htmlFor="notes" className="label">
              {t('checkout.notes')}{' '}
              <span className="font-normal normal-case tracking-normal text-ink-muted">({t('common.optional')})</span>
            </label>
            <textarea
              id="notes"
              rows={3}
              value={form.notes}
              onChange={(event) => update('notes', event.target.value)}
              placeholder={t('checkout.notesPh')}
              className="input resize-none"
            />
          </section>

          <p className="flex items-start gap-2 text-[10px] leading-relaxed text-ink-muted">
            <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
            {t('checkout.agreement')}
          </p>
        </form>
        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="border border-ink/10 bg-white">
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <h2 className="text-[11px] font-semibold uppercase tracking-widest2">{t('checkout.summary')}</h2>
              <Link to="/cart" className="text-[10px] uppercase tracking-widest2 text-ink-muted underline underline-offset-4 hover:text-ink">
                {t('checkout.editBag')}
              </Link>
            </div>

            <ul className="max-h-[320px] divide-y divide-ink/5 overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.key} className="flex gap-3 py-4">
                  <SafeImage
                    src={item.image}
                    alt={pick(item, 'name')}
                    wrapperClassName="relative h-20 w-16 shrink-0"
                    className="h-full w-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[12px] font-medium text-ink">{pick(item, 'name')}</p>
                    <p className="mt-0.5 text-[10px] text-ink-muted">
                      {[item.size, item.color].filter(Boolean).join(' · ')}
                      {item.quantity > 1 ? ` · ×${item.quantity}` : ''}
                    </p>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>

            <div className="space-y-2.5 border-t border-ink/10 px-5 py-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">{t('cart.subtotal')}</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">{t('checkout.shippingLabel')}</span>
                <span>{shippingFee === 0 ? t('common.free') : formatPrice(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-ink/10 pt-3 text-base font-semibold">
                <span>{t('checkout.totalLabel')}</span>
                <span>{formatPrice(total)}</span>
              </div>
            </div>

            <div className="px-5 pb-5">
              <button type="submit" form="checkout-form" disabled={submitting} className="btn-dark w-full">
                {submitting ? t('checkout.placing') : t('checkout.placeOrder')}
              </button>
              <p className="mt-3 text-[10px] leading-relaxed text-ink-muted">{t('checkout.demoNotice')}</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
