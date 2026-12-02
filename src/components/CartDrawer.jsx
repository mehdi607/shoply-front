import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart, useCartDrawerOpen, useShopActions } from '../context/contexts';
import { formatPrice, productPath } from '../lib/shop';
import Dialog from './Dialog';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const open = useCartDrawerOpen();
  const { lines, count, subtotal, discount, missing, progress } = useCart();
  const { closeCart, setQuantity, removeFromCart } = useShopActions();
  if (!open) return null;

  return (
    <Dialog title={`Panier (${count})`} onClose={closeCart} variant="dialog-drawer cart-drawer">
      {lines.length === 0 ? (
        <div className="empty" style={{ padding: '48px 0' }}>
          <p className="muted">Votre panier est vide.</p>
          <button type="button" className="btn btn-primary" onClick={closeCart}>Continuer mes achats</button>
        </div>
      ) : (
        <div className="drawer-content">
          <div className="stack" style={{ gap: 8 }}>
            <p className="small" role="status">
              {missing > 0 ? <>Plus que <strong>{formatPrice(missing)}</strong> pour la livraison offerte</> : <strong>Livraison offerte</strong>}
            </p>
            <div className={`progress ${missing ? '' : 'done'}`} aria-hidden="true"><div style={{ transform: `scaleX(${progress / 100})` }} /></div>
          </div>

          <ul className="drawer-lines">
            {lines.map(({ key, product, size, quantity, max }) => (
              <li key={key}>
                <ProductImage src={product.image} sizes="72px" />
                <div className="stack" style={{ gap: 6 }}>
                  <Link to={productPath(product)} onClick={closeCart} className="small" style={{ fontWeight: 600 }}>{product.name}</Link>
                  {size && <span className="small muted">Taille {size}</span>}
                  <div className="row" style={{ gap: 6 }}>
                    <div className="qty" role="group" aria-label={`Quantité de ${product.name}`}>
                      <button type="button" className="icon-btn" aria-label="Diminuer" disabled={quantity <= 1} onClick={() => setQuantity(key, quantity - 1)}><Minus size={14} aria-hidden="true" /></button>
                      <span className="num">{quantity}</span>
                      <button type="button" className="icon-btn" aria-label="Augmenter" disabled={quantity >= max} onClick={() => setQuantity(key, quantity + 1)}><Plus size={14} aria-hidden="true" /></button>
                    </div>
                    <button type="button" className="icon-btn" aria-label={`Retirer ${product.name}`} onClick={() => removeFromCart(key)}><Trash2 size={16} aria-hidden="true" /></button>
                  </div>
                </div>
                <strong className="price small">{formatPrice(product.price * quantity)}</strong>
              </li>
            ))}
          </ul>

          <div className="drawer-footer stack">
            <div className="summary-line"><span>Sous-total</span><strong className="price">{formatPrice(subtotal - discount)}</strong></div>
            <p className="small muted">Livraison et codes promo calculés à l'étape suivante.</p>
            <Link className="btn btn-primary btn-block" to="/commande" onClick={closeCart}>Commander</Link>
            <Link className="btn btn-ghost btn-block" to="/panier" onClick={closeCart}>Voir le panier</Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
