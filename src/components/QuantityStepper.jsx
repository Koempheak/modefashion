import { MinusIcon, PlusIcon } from './Icons';

/** Accessible +/- quantity control used in cart, drawer and product page. */
export default function QuantityStepper({
  value = 1,
  onChange,
  min = 1,
  max = 99,
  size = 'md',
  className = '',
  disabled = false,
  label = 'Quantity',
}) {
  const padding = size === 'sm' ? 'h-8 w-8' : 'h-11 w-10';
  const text = size === 'sm' ? 'w-8 text-xs' : 'w-12 text-sm';

  const setValue = (next) => {
    if (disabled) return;
    const clamped = Math.max(min, Math.min(Number(next) || min, max));
    onChange?.(clamped);
  };

  return (
    <div className={`inline-flex items-center border border-ink/20 bg-white ${className}`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => setValue(value - 1)}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
        className={`${padding} flex items-center justify-center text-ink transition-colors duration-150 hover:bg-sand disabled:opacity-30`}
      >
        <MinusIcon className="h-3.5 w-3.5" />
      </button>
      <span className={`${text} text-center font-medium tabular-nums`} aria-live="polite">
        {value}
      </span>
      <button
        type="button"
        onClick={() => setValue(value + 1)}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
        className={`${padding} flex items-center justify-center text-ink transition-colors duration-150 hover:bg-sand disabled:opacity-30`}
      >
        <PlusIcon className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
