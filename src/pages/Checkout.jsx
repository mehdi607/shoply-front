import { useEffect, useRef, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import OrderSummary from '../components/OrderSummary';
import Seo from '../components/Seo';
import { useCart, useShopActions, useUser } from '../context/contexts';
import { formatPrice } from '../lib/shop';

const STEPS = ['Coordonnées', 'Livraison', 'Vérification'];

export default function Checkout() {
  const { lines, total } = useCart();
  const { clearCart } = useShopActions();
  const user = useUser();
  const heading = useRef(null);
  const lastStep = useRef(0);
  const [step, setStep] = useState(0);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState({ email: user?.email ?? '', name: user?.name ?? '', address: '', zip: '', city: '' });

  useEffect(() => {
    if (lastStep.current === step && !done) return;
    lastStep.current = step;
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [step, done]);

  const seo = <Seo title="Commande" description="Finaliser votre commande Shoply." path="/commande" noindex />;

  if (done) {
    return (
      <div className="empty">
        {seo}
        <h1 ref={heading} tabIndex={-1}>Parcours terminé</h1>
        <p className="muted">Commande de démonstration de {formatPrice(done.total)}. Aucun paiement n'a été effectué.</p>
        <Link className="btn btn-primary" to="/" viewTransition>Retour au catalogue</Link>
      </div>
    );
  }
  if (!lines.length) return <Navigate to="/panier" replace />;

  const field = (name, label, props = {}) => (
    <label className={`field ${props.full ? 'full' : ''}`}>
      {label}
      <input className="input" name={name} required value={form[name]} onChange={(e) => setForm({ ...form, [name]: e.target.value })} {...{ ...props, full: undefined }} />
    </label>
  );

  const submit = (e) => {
    e.preventDefault();
    if (step < 2) return setStep(step + 1);
    // À remplacer : POST /api/checkout, recalcul serveur, puis redirection vers Stripe Checkout.
    setDone({ total });
    clearCart();
  };

  return (
    <>
      {seo}
      <h1>Commande</h1>
      <ol className="steps">
        {STEPS.map((label, i) => <li key={label} data-done={i < step} aria-current={i === step ? 'step' : undefined}>{i + 1}. {label}</li>)}
      </ol>
      <div className="cart-layout" style={{ marginTop: 0 }}>
        <form className="glass-card panel stack" onSubmit={submit}>
          <h2 ref={heading} tabIndex={-1}>{STEPS[step]}</h2>
          <div className="form-grid">
            {step === 0 && (
              <>
                {field('email', 'Adresse e-mail', { type: 'email', autoComplete: 'email', full: true })}
                {field('name', 'Nom complet', { autoComplete: 'name', full: true })}
              </>
            )}
            {step === 1 && (
              <>
                {field('address', 'Adresse', { autoComplete: 'street-address', full: true })}
                {field('zip', 'Code postal', { autoComplete: 'postal-code', inputMode: 'numeric', pattern: '[0-9]{5}', title: '5 chiffres' })}
                {field('city', 'Ville', { autoComplete: 'address-level2' })}
              </>
            )}
            {step === 2 && (
              <div className="full stack">
                <div><strong>{form.name}</strong><div className="muted">{form.email}</div></div>
                <div className="muted">{form.address}<br />{form.zip} {form.city}</div>
                {lines.map((l) => (
                  <div key={l.key} className="summary-line small"><span>{l.quantity} × {l.product.name}{l.size ? ` (${l.size})` : ''}</span><span className="price">{formatPrice(l.product.price * l.quantity)}</span></div>
                ))}
                <p className="notice">Mode démonstration : le paiement n'est pas encore branché.</p>
              </div>
            )}
          </div>
          <div className="row between">
            {step > 0
              ? <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>Retour</button>
              : <Link className="btn btn-ghost" to="/panier">Panier</Link>}
            <button className="btn btn-primary">{step < 2 ? 'Continuer' : 'Terminer la démonstration'}</button>
          </div>
        </form>
        <OrderSummary />
      </div>
    </>
  );
}
