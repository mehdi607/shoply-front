import { useCart } from '../context/contexts';
import { formatPrice } from '../lib/shop';

export default function OrderSummary({ children }) {
  const { count, subtotal, discount, shipping, total } = useCart();
  return (
    <aside className="glass-card panel summary" aria-label="Récapitulatif">
      <h2 style={{ fontSize: '1.15rem' }}>Récapitulatif</h2>
      <div className="summary-line"><span className="muted">Sous-total ({count} article{count > 1 ? 's' : ''})</span><span className="price">{formatPrice(subtotal)}</span></div>
      {discount > 0 && <div className="summary-line"><span className="muted">Remise</span><span className="price" style={{ color: 'var(--success)' }}>-{formatPrice(discount)}</span></div>}
      <div className="summary-line"><span className="muted">Livraison</span><span className="price">{shipping ? formatPrice(shipping) : 'Offerte'}</span></div>
      <div className="summary-line summary-total"><span>Total</span><span className="price">{formatPrice(total)}</span></div>
      {children}
    </aside>
  );
}
