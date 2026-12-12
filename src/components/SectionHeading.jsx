import { Link } from 'react-router-dom';
import { ArrowRightIcon } from './Icons';

/** Consistent section header used across the storefront. */
export default function SectionHeading({
  eyebrow,
  title,
  subtitle,
  actionLabel,
  actionTo,
  align = 'left',
  tone = 'dark',
  className = '',
}) {
  const centered = align === 'center';
  const titleColor = tone === 'light' ? 'text-cream' : 'text-ink';
  const mutedColor = tone === 'light' ? 'text-cream/70' : 'text-ink-muted';

  return (
    <div className={`flex flex-col gap-5 ${centered ? 'items-center text-center' : 'sm:flex-row sm:items-end sm:justify-between'} ${className}`}>
      <div className={centered ? 'max-w-2xl' : 'max-w-2xl'}>
        {eyebrow && (
          <p className={`eyebrow ${tone === 'light' ? 'text-cream/60' : 'text-bronze'}`}>{eyebrow}</p>
        )}
        <h2 className={`mt-3 font-display text-2xl leading-tight tracking-tight sm:text-3xl lg:text-[34px] ${titleColor}`}>
          {title}
        </h2>
        {subtitle && <p className={`mt-3 max-w-xl text-sm leading-relaxed ${mutedColor} ${centered ? 'mx-auto' : ''}`}>{subtitle}</p>}
      </div>

      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className={`group inline-flex shrink-0 items-center gap-2 border-b pb-1 text-[11px] font-semibold uppercase tracking-widest2 transition-colors duration-300 ${
            tone === 'light'
              ? 'border-cream/30 text-cream hover:border-cream'
              : 'border-ink/25 text-ink hover:border-ink hover:text-bronze'
          }`}
        >
          {actionLabel}
          <ArrowRightIcon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </div>
  );
}
