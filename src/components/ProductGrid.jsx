import ProductCard from './ProductCard';

/**
 * Responsive product grid: 2 columns on mobile, 3 on tablet, 4 on desktop.
 */
export default function ProductGrid({ products = [], className = '', emptyState = null, eager = false }) {
  if (!products.length) return emptyState;

  return (
    <div className={`grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-14 ${className}`}>
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          className={eager && index < 4 ? 'animate-fade-up' : ''}
        />
      ))}
    </div>
  );
}
