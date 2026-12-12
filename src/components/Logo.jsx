import { Link } from 'react-router-dom';

/**
 * MODE FASHION wordmark — original branding, drawn in type for crisp scaling.
 */
export default function Logo({ className = '', tone = 'dark', compact = false, onClick }) {
  const color = tone === 'light' ? 'text-cream' : 'text-ink';

  return (
    <Link
      to="/"
      onClick={onClick}
      aria-label="MODE FASHION — home"
      className={`group inline-flex flex-col leading-none ${color} ${className}`}
    >
      <span className={`font-display text-[22px] tracking-[0.38em] sm:text-[26px] ${compact ? 'sm:text-[22px]' : ''}`}>
        MODE
      </span>
      <span className="mt-1 flex items-center gap-2">
        <span className="h-px w-4 bg-current opacity-40 transition-all duration-500 group-hover:w-7" />
        <span className="text-[8px] font-medium uppercase tracking-[0.42em] sm:text-[9px]">
          {compact ? 'Fashion' : 'Fashion · Phnom Penh'}
        </span>
      </span>
    </Link>
  );
}
