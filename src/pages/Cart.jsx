import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import OrderSummary from '../components/OrderSummary';
import ProductImage from '../components/ProductImage';
import Seo from '../components/Seo';
import { useCart, useShopActions } from '../context/contexts';
import { checkPromo, formatPrice, productPath } from '../lib/shop';

function FreeShipping({ missing, progress }) {
  return (
    <div className="glass-card panel stack" style={{ gap: 10 }}>
      <p role="status">{missing > 0 ? <>Plus que <strong>{formatPrice(missing)}</strong> pour la livraison offerte</> : <strong>Livraison offerte</strong>}</p>
      <div className={`progress ${missing ? '' : 'done'}`} role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
        <div style={{ transform: `scaleX(${progress / 100})` }} />
      </div>
    </div>
  );
}

function PromoForm() {
  const { promoCode, subtotal, promoError } = useCart();
  const { applyPromo } = useShopActions();
  const [error, setError] = useState(null);

  if (promoCode) {
    return (
      <div>
        <div className="row between"><span className="badge">{promoCode}</span>
          <button type="button" className="icon-btn" aria-label={`Retirer le code ${promoCode}`} onClick={() => applyPromo(null)}><X size={16} aria-hidden="true" /></button>
        </div>
        {promoError && <p className="error" role="alert">{promoError}</p>}
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    const result = checkPromo(new FormData(e.currentTarget).get('code'), subtotal);
    setError(result.ok ? null : result.message);
    if (result.ok) applyPromo(result.code);
  };

  return (
    <form onSubmit={submit}>
      <label className="field" htmlFor="promo">Code promo</label>
      <div className="row" style={{ gap: 8, marginTop: 6 }}>
        <input className="input" id="promo" name="code" required autoComplete="off" autoCapitalize="characters" aria-describedby={error ? 'promo-error' : undefined} aria-invalid={Boolean(error)} />
        <button className="btn btn-ghost">Appliquer</button>
      </div>
      {error && <p className="error" id="promo-error" role="alert">{error}</p>}
    </form>
  );
}

export default function Cart() {
  const { lines, missing, progress } = useCart();
  const { setQuantity, removeFromCart } = useShopActions();
  const seo = <Seo title="Panier" description="Votre panier Shoply." path="/panier" noindex />;

  if (!lines.length) {
    return (
      <div className="empty">
        {seo}
        <h1>Votre panier est vide</h1>
        <p className="muted">Les articles que vous ajoutez sont conservés ici.</p>
        <Link className="btn btn-primary" to="/" viewTransition>Découvrir le catalogue</Link>
      </div>
    );
  }

  return (
    <>
      {seo}
      <h1>Votre panier</h1>
      <div className="cart-layout">
        <div>
          <FreeShipping missing={missing} progress={progress} />
          {lines.map(({ key, product, size, quantity, max }) => (
            <article key={key} className="cart-line">
              <ProductImage src={product.image} sizes="92px" />
              <div className="stack" style={{ gap: 8, justifyItems: 'start' }}>
                <h2 style={{ fontSize: '1rem' }}><Link to={productPath(product)} viewTransition>{product.name}</Link></h2>
                <span className="small muted">{size ? `Taille ${size}, ` : ''}{formatPrice(product.price)} l'unité</span>
                <div className="row">
                  <div className="qty" role="group" aria-label={`Quantité de ${product.name}`}>
                    <button type="button" className="icon-btn" aria-label="Diminuer la quantité" disabled={quantity <= 1} onClick={() => setQuantity(key, quantity - 1)}><Minus size={16} aria-hidden="true" /></button>
                    <span className="num" aria-live="polite">{quantity}</span>
                    <button type="button" className="icon-btn" aria-label="Augmenter la quantité" disabled={quantity >= max} onClick={() => setQuantity(key, quantity + 1)}><Plus size={16} aria-hidden="true" /></button>
                  </div>
                  <button type="button" className="icon-btn" aria-label={`Retirer ${product.name}`} onClick={() => removeFromCart(key)}><Trash2 size={18} aria-hidden="true" /></button>
                </div>
                {quantity >= max && <span className="small muted">Stock maximum atteint</span>}
              </div>
              <strong className="price">{formatPrice(product.price * quantity)}</strong>
            </article>
          ))}
        </div>
        <OrderSummary>
          <PromoForm />
          <Link className="btn btn-primary btn-block" to="/commande" viewTransition>Passer la commande</Link>
        </OrderSummary>
      </div>
    </>
  );
}
