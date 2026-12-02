import { Star } from 'lucide-react';
import { averageRating, formatPrice, LOW_STOCK } from '../lib/shop';

export function Price({ product, className = '' }) {
  return (
    <span className={`price ${className}`}>
      {product.compareAt && <span className="sr-only">Prix actuel : </span>}
      {formatPrice(product.price)}
      {product.compareAt && (
        <> <s className="old-price"><span className="sr-only">Ancien prix : </span>{formatPrice(product.compareAt)}</s></>
      )}
    </span>
  );
}

export function Rating({ reviews }) {
  if (!reviews.length) return null;
  return (
    <span className="rating">
      <Star size={14} aria-hidden="true" />
      <span className="sr-only">Note :</span>
      {averageRating(reviews).toLocaleString('fr-FR', { maximumFractionDigits: 1 })}/5 ({reviews.length} avis{reviews.every((r) => r.demo) ? ' d’exemple' : ''})
    </span>
  );
}

export function Badges({ product }) {
  const percent = product.compareAt && Math.round((1 - product.price / product.compareAt) * 100);
  return (
    <div className="badges">
      {product.stock === 0 && <span className="badge">Épuisé</span>}
      {product.stock > 0 && percent && <span className="badge badge-promo">-{percent} %</span>}
      {product.stock > 0 && product.stock <= LOW_STOCK && (
        <span className="badge badge-low">Plus que {product.stock}</span>
      )}
    </div>
  );
}

export function SizePicker({ product, value, onChange, error, name }) {
  if (!product.sizes) return null;
  return (
    <div>
      <fieldset className="chips" aria-describedby={error ? `${name}-err` : undefined}>
        <legend>Taille</legend>
        {product.sizes.map((size) => (
          <label key={size} className="chip">
            <input className="sr-only" type="radio" name={name} value={size} checked={value === size} onChange={() => onChange(size)} />
            {size}
          </label>
        ))}
      </fieldset>
      {error && <p className="error" id={`${name}-err`} role="alert">Choisissez une taille.</p>}
    </div>
  );
}
