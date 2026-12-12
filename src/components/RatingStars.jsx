import { StarIcon } from './Icons';

/** Compact star rating with optional review count. */
export default function RatingStars({ value = 0, reviews, className = '', size = 'sm', showValue = false }) {
  const rating = Math.max(0, Math.min(5, Number(value) || 0));
  const starSize = size === 'lg' ? 'h-4 w-4' : size === 'xs' ? 'h-3 w-3' : 'h-3.5 w-3.5';

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="flex items-center gap-0.5 text-bronze" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((index) => (
          <StarIcon key={index} filled={index <= Math.round(rating)} className={`${starSize} ${index <= Math.round(rating) ? '' : 'opacity-30'}`} />
        ))}
      </span>
      {showValue && <span className="text-[11px] font-medium text-ink-soft">{rating.toFixed(1)}</span>}
      {typeof reviews === 'number' && (
        <span className="text-[11px] text-ink-muted">({reviews})</span>
      )}
      <span className="sr-only">{rating.toFixed(1)} out of 5</span>
    </span>
  );
}
