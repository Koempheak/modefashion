import { useState } from 'react';

const FALLBACK = '/images/placeholder.svg';

/**
 * <img> wrapper that never leaves a broken image on screen:
 * it swaps to the bundled local placeholder if the remote photo fails.
 *
 * Pass `wrapperClassName` to control positioning (e.g. "absolute inset-0").
 */
export default function SafeImage({
  src,
  alt = '',
  className = '',
  wrapperClassName = 'relative',
  sizes,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const source = failed || !src ? FALLBACK : src;

  return (
    <span className={`block overflow-hidden bg-sand ${wrapperClassName}`}>
      {!loaded && <span className="absolute inset-0 animate-pulse bg-sand-dark/60" aria-hidden="true" />}
      <img
        src={source}
        alt={alt}
        sizes={sizes}
        loading={loading}
        decoding={decoding}
        fetchpriority={fetchPriority}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setFailed(true);
          setLoaded(true);
        }}
        className={`${className} ${loaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-500`}
      />
    </span>
  );
}
