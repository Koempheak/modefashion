import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRightIcon } from './Icons';

/** Breadcrumb trail: items = [{ label, to }] */
export default function Breadcrumbs({ items = [], className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={`flex flex-wrap items-center gap-1.5 text-[11px] tracking-wide text-ink-muted ${className}`}>
      {items.map((item, index) => {
        const last = index === items.length - 1;
        return (
          <Fragment key={`${item.label}-${index}`}>
            {item.to && !last ? (
              <Link to={item.to} className="transition-colors duration-200 hover:text-ink">
                {item.label}
              </Link>
            ) : (
              <span className={last ? 'text-ink' : ''} aria-current={last ? 'page' : undefined}>
                {item.label}
              </span>
            )}
            {!last && <ChevronRightIcon className="h-3 w-3 opacity-50" />}
          </Fragment>
        );
      })}
    </nav>
  );
}
