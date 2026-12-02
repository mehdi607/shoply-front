import { memo, useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { flyToCart } from '../lib/flyToCart';
import { productPath } from '../lib/shop';
import FavoriteButton from './FavoriteButton';
import { Badges, Price, Rating, SizePicker } from './Product.parts';
import ProductImage from './ProductImage';
import QuickView from './QuickView';
import { useAddToCart } from './useAddToCart';

function ProductCard({ product }) {
  const card = useRef(null);
  const name = useId();
  const [quickView, setQuickView] = useState(false);
  const [hovered, setHovered] = useState(false);
  const second = product.images?.[1];
  const { size, sizeError, setSize, add } = useAddToCart(product);
  const soldOut = product.stock === 0;

  return (
    <article ref={card} className="glass-card product-card" onPointerEnter={() => second && setHovered(true)}>
      <div className="card-media">
        <ProductImage src={product.image} sizes="(max-width: 640px) 50vw, 280px" />
        {second && hovered && <ProductImage className="card-alt" src={second.src} sizes="280px" />}
      </div>
      <Badges product={product} />
      <FavoriteButton product={product} />
      <button type="button" className="icon-btn quick-btn" aria-label={`Aperçu rapide : ${product.name}`} onClick={() => setQuickView(true)}>
        <Eye size={18} aria-hidden="true" />
      </button>
      <div className="body">
        <span className="small muted">{product.shop}</span>
        <h3><Link to={productPath(product)} viewTransition>{product.name}</Link></h3>
        <Rating reviews={product.reviews} />
        <Price product={product} />
        <div className="actions">
          <SizePicker product={product} value={size} onChange={setSize} error={sizeError} name={name} />
          <button
            type="button"
            className="btn btn-primary btn-block"
            disabled={soldOut}
            aria-label={soldOut ? `${product.name} : épuisé` : `Ajouter au panier : ${product.name}`}
            onClick={() => add() && flyToCart(card.current.querySelector('img'))}
          >
            {soldOut ? 'Épuisé' : 'Ajouter au panier'}
          </button>
        </div>
      </div>
      {quickView && <QuickView product={product} onClose={() => setQuickView(false)} />}
    </article>
  );
}

// La carte ne lit aucun contexte volatil : memo suffit à la figer quand le panier change.
export default memo(ProductCard);
