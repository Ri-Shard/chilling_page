import { currentPrice, formatPrice, isOnSale } from '../lib/format.js';

/** Precio de una prenda; si está en promo muestra el normal tachado. */
export default function Price({ product, className = '' }) {
  if (!isOnSale(product)) return <span className={className}>{formatPrice(product.price)}</span>;
  return (
    <span className={`${className} price-sale`}>
      <span className="price-now">{formatPrice(currentPrice(product))}</span>
      <s className="price-was">
        <span className="visually-hidden">Antes </span>
        {formatPrice(product.price)}
      </s>
    </span>
  );
}
