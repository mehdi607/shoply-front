import { formatPrice } from '../lib/shop';

const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
const toLocalDate = (utc) => dateFormat.format(new Date(`${utc.replace(' ', 'T')}Z`));

export default function OrderList({ orders, showCustomer = false }) {
  if (!orders.length) return <p className="muted">Aucune commande pour le moment.</p>;
  return (
    <div className="stack" style={{ gap: 14 }}>
      {orders.map((o) => (
        <details key={o.id} className="glass-card order">
          <summary>
            <strong>{o.number}</strong>
            <span className="muted small">{toLocalDate(o.createdAt)}</span>
            {showCustomer && <span className="small">{o.name} · {o.email}</span>}
            <span className="badge">{o.status}</span>
            <strong className="price" style={{ marginLeft: 'auto' }}>{formatPrice(o.total)}</strong>
          </summary>
          <div className="order-body">
            {o.items.map((i, n) => (
              <div key={n} className="summary-line small">
                <span>{i.quantity} × {i.name}{i.size ? ` (${i.size})` : ''}</span>
                <span className="price">{formatPrice(i.price * i.quantity)}</span>
              </div>
            ))}
            {o.discount > 0 && <div className="summary-line small"><span>Remise {o.promoCode}</span><span className="price">−{formatPrice(o.discount)}</span></div>}
            <div className="summary-line small"><span>Livraison</span><span className="price">{o.shipping ? formatPrice(o.shipping) : 'Offerte'}</span></div>
            <p className="small muted">Livraison : {o.address}, {o.zip} {o.city}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
