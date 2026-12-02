import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import OrderList from '../components/OrderList';
import Seo from '../components/Seo';
import { useUser } from '../context/contexts';
import { api } from '../lib/api';

export default function Orders() {
  const user = useUser();
  const [state, setState] = useState({ status: 'loading' });

  useEffect(() => {
    if (!user) return;
    let alive = true;
    api('/orders')
      .then((data) => alive && setState({ status: 'ready', orders: data.orders }))
      .catch((e) => alive && setState({ status: 'error', message: e.message }));
    return () => { alive = false; };
  }, [user]);

  return (
    <>
      <Seo title="Mes commandes" description="Historique de vos commandes Shoply." path="/commandes" noindex />
      <h1 style={{ marginBottom: 24 }}>Mes commandes</h1>
      {!user && (
        <div className="glass-card empty">
          <p className="muted">Connectez-vous (icône en haut à droite) pour voir vos commandes.</p>
          <Link className="btn btn-primary" to="/">Retour à la boutique</Link>
        </div>
      )}
      {user && state.status === 'loading' && <p className="muted">Chargement…</p>}
      {user && state.status === 'error' && <p className="notice">{state.message}</p>}
      {user && state.status === 'ready' && <OrderList orders={state.orders} />}
    </>
  );
}
