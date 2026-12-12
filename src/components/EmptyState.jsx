import { Link } from 'react-router-dom';

/** Shared empty / error state block. */
export default function EmptyState({ icon: Icon, title, text, actionLabel, actionTo, onAction, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center border border-dashed border-ink/20 bg-white/60 px-6 py-16 text-center ${className}`}>
      {Icon && (
        <span className="mb-5 flex h-14 w-14 items-center justify-center rounded-full border border-ink/10 text-ink-muted">
          <Icon className="h-6 w-6" />
        </span>
      )}
      <h3 className="font-display text-xl">{title}</h3>
      {text && <p className="mt-2 max-w-sm text-sm leading-relaxed text-ink-muted">{text}</p>}

      {actionLabel &&
        (actionTo ? (
          <Link to={actionTo} className="btn-dark mt-7">
            {actionLabel}
          </Link>
        ) : (
          <button type="button" onClick={onAction} className="btn-dark mt-7">
            {actionLabel}
          </button>
        ))}
    </div>
  );
}
