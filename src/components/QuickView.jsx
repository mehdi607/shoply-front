import { useId } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { productPath } from '../lib/shop';
import Dialog from './Dialog';
import { Price, Rating, SizePicker } from './Product.parts';
import ProductImage from './ProductImage';
import { useAddToCart } from './useAddToCart';

export default function QuickView({ product, onClose }) {
  const name = useId();
  const { size, sizeError, setSize, add } = useAddToCart(product);
  const soldOut = product.stock === 0;

  return createPortal(
    <Dialog title={product.name} onClose={onClose} variant="dialog-wide">
      <div className="quick">
        <ProductImage src={product.image} alt={product.name} sizes="400px" />
        <div className="stack" style={{ alignContent: 'start' }}>
          <Rating reviews={product.reviews} />
          <Price product={product} className="buy-price" />
          <p className="muted">{product.description}</p>
          <SizePicker product={product} value={size} onChange={setSize} error={sizeError} name={name} />
          <button type="button" className="btn btn-primary" disabled={soldOut} onClick={() => add() && onClose()}>
            {soldOut ? 'Épuisé' : 'Ajouter au panier'}
          </button>
          <Link className="btn btn-ghost" to={productPath(product)} onClick={onClose} viewTransition>Voir la fiche complète</Link>
        </div>
      </div>
    </Dialog>,
    document.body,
  );
}
