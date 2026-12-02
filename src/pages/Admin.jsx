import { useActionState, useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Seo from '../components/Seo';
import { api } from '../lib/api';
import { formatPrice, normalize } from '../lib/shop';
import OrderList from '../components/OrderList';

// Les dates de SQLite sont en UTC : on les affiche à l'heure locale.
const dateFormat = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
const toLocal = (utc) => dateFormat.format(new Date(`${utc.replace(' ', 'T')}Z`));

function LoginForm({ onSuccess }) {
  const [error, submit, pending] = useActionState(async (_, form) => {
    try {
      await api('/admin/login', { password: form.get('password') });
      onSuccess();
      return null;
    } catch (e) {
      return e.message;
    }
  }, null);

  return (
    <form className="glass-card panel stack" action={submit} style={{ maxWidth: 420 }}>
      <h2 style={{ fontSize: '1.2rem' }}>Accès administrateur</h2>
      <label className="field">
        Mot de passe administrateur
        <input className="input" name="password" type="password" required autoComplete="current-password" autoFocus />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn btn-primary" disabled={pending}>{pending ? 'Vérification…' : 'Entrer'}</button>
    </form>
  );
}

export default function Admin() {
  const [state, setState] = useState({ status: 'loading' });
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('clients');

  const load = useCallback(async () => {
    try {
      const [data, orders] = await Promise.all([api('/admin/users'), api('/admin/orders')]);
      setState({ status: 'ready', ...data, orders, at: new Date() });
    } catch (e) {
      setState({ status: e.message.includes('requise') ? 'login' : 'error', message: e.message });
    }
  }, []);

  useEffect(() => {
    // Chargement initial des clients depuis l'API d'administration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const users = useMemo(() => {
    if (state.status !== 'ready') return [];
    const words = normalize(query);
    return words ? state.users.filter((u) => normalize(`${u.email} ${u.name}`).includes(words)) : state.users;
  }, [state, query]);

  const logout = async () => {
    await api('/admin/logout', {}).catch(() => {});
    setState({ status: 'login' });
  };

  return (
    <>
      <Seo title="Administration" description="Espace administrateur Shoply." path="/admin" noindex />
      <h1 style={{ marginBottom: 24 }}>Administration</h1>

      {state.status === 'loading' && <p className="muted">Chargement…</p>}
      {state.status === 'login' && <LoginForm onSuccess={load} />}
      {state.status === 'error' && <p className="notice">{state.message}</p>}

      {state.status === 'ready' && (
        <div className="stack" style={{ gap: 20 }}>
          <div className="row between" style={{ flexWrap: 'wrap' }}>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <div className="glass-card panel" style={{ padding: '16px 22px' }}>
                <div className="small muted">Comptes clients</div>
                <div className="num" style={{ fontSize: '2rem', fontWeight: 700 }}>{state.total}</div>
              </div>
              <div className="glass-card panel" style={{ padding: '16px 22px' }}>
                <div className="small muted">Commandes</div>
                <div className="num" style={{ fontSize: '2rem', fontWeight: 700 }}>{state.orders.count}</div>
              </div>
              <div className="glass-card panel" style={{ padding: '16px 22px' }}>
                <div className="small muted">Montant total (démo)</div>
                <div className="num" style={{ fontSize: '2rem', fontWeight: 700 }}>{formatPrice(state.orders.revenue)}</div>
              </div>
            </div>
            <div className="row" style={{ flexWrap: 'wrap' }}>
              <input className="input" type="search" placeholder="Rechercher un e-mail ou un nom" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Rechercher un client" style={{ width: 260 }} />
              <button type="button" className="btn btn-ghost" onClick={load}><RefreshCw size={16} aria-hidden="true" /> Actualiser</button>
              <button type="button" className="btn btn-ghost" onClick={logout}>Se déconnecter</button>
            </div>
          </div>

          <div className="chips" role="tablist" aria-label="Données">
            <button type="button" role="tab" className="chip" aria-selected={tab === 'clients'} aria-pressed={tab === 'clients'} onClick={() => setTab('clients')}>Clients</button>
            <button type="button" role="tab" className="chip" aria-selected={tab === 'commandes'} aria-pressed={tab === 'commandes'} onClick={() => setTab('commandes')}>Commandes</button>
          </div>

          {tab === 'commandes' && <OrderList orders={state.orders.orders} showCustomer />}

          {tab === 'clients' && <div className="glass-card" style={{ overflowX: 'auto' }}>
            <table className="admin-table">
              <thead><tr><th>#</th><th>E-mail</th><th>Nom</th><th>Inscription</th></tr></thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id}><td className="num">{u.id}</td><td>{u.email}</td><td>{u.name}</td><td className="num">{toLocal(u.created_at)}</td></tr>
                ))}
                {users.length === 0 && <tr><td colSpan={4} className="muted">{state.total ? 'Aucun résultat.' : 'Aucun compte pour le moment.'}</td></tr>}
              </tbody>
            </table>
          </div>}
          <p className="small muted">Mis à jour à {state.at.toLocaleTimeString('fr-FR')}. Les mots de passe ne sont jamais affichés : ils sont stockés sous forme d'empreinte.</p>
        </div>
      )}
    </>
  );
}
