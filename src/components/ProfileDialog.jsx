import { useActionState, useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useShopActions, useUser } from '../context/contexts';
import Dialog from './Dialog';

function PasswordField({ mode }) {
  const [visible, setVisible] = useState(false);
  return (
    <label className="field">
      Mot de passe
      <span className="password">
        <input
          className="input"
          name="password"
          type={visible ? 'text' : 'password'}
          required
          minLength={8}
          maxLength={128}
          autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
          aria-describedby={mode === 'register' ? 'password-hint' : undefined}
        />
        <button type="button" className="icon-btn" aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'} onClick={() => setVisible(!visible)}>
          {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </span>
      {mode === 'register' && <span id="password-hint" className="small muted">8 caractères minimum. Une phrase de plusieurs mots est idéale.</span>}
    </label>
  );
}

export default function ProfileDialog({ onClose }) {
  const user = useUser();
  const { register, login, logout } = useShopActions();
  const [mode, setMode] = useState('login');
  const form = useRef(null);
  const switched = useRef(false);

  // Après un changement d'onglet, le curseur va dans le premier champ (sinon la saisie se perd).
  useEffect(() => {
    if (switched.current) form.current?.querySelector('input')?.focus();
  }, [mode]);

  // React vide le formulaire après l'envoi : on renvoie nom et e-mail pour les réafficher.
  // Le mot de passe, lui, n'est jamais conservé.
  const [result, submit, pending] = useActionState(async (_, data) => {
    const values = { name: data.get('name') ?? '', email: data.get('email') };
    try {
      if (mode === 'register') await register({ ...values, password: data.get('password') });
      else await login({ email: values.email, password: data.get('password') });
      onClose();
      return null;
    } catch (e) {
      return { error: e.message, values, mode };
    }
  }, null);
  // Une erreur ne s'affiche que dans l'onglet où elle s'est produite.
  const error = result?.mode === mode ? result.error : null;

  useEffect(() => {
    if (error) form.current?.querySelector('input[name=password]')?.focus();
  }, [result, error]);

  if (user) {
    return (
      <Dialog title="Mon compte" onClose={onClose}>
        <div className="stack">
          <div><strong>{user.name}</strong><div className="muted">{user.email}</div></div>
          <Link className="btn btn-primary" to="/commandes" onClick={onClose}>Mes commandes</Link>
          <button type="button" className="btn btn-ghost" onClick={async () => { await logout(); onClose(); }}>Se déconnecter</button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog title={mode === 'register' ? 'Créer un compte' : 'Se connecter'} onClose={onClose}>
      {/* key : les champs repartent à zéro quand on change d'onglet */}
      <form key={mode} ref={form} className="stack" action={submit}>
        {mode === 'register' && (
          <label className="field">Nom<input className="input" name="name" required maxLength={80} autoComplete="name" defaultValue={result?.values.name} data-autofocus /></label>
        )}
        <label className="field">Adresse e-mail<input className="input" name="email" type="email" required maxLength={254} autoComplete="email" defaultValue={result?.values.email} {...(mode === 'login' && { 'data-autofocus': true })} /></label>
        <PasswordField mode={mode} />
        {error && <p className="error" role="alert">{error}</p>}
        <button className="btn btn-primary" disabled={pending}>
          {pending ? 'Patientez…' : mode === 'register' ? 'Créer mon compte' : 'Se connecter'}
        </button>
        <p className="small muted" style={{ textAlign: 'center' }}>
          {mode === 'register' ? 'Déjà un compte ? ' : 'Pas encore de compte ? '}
          <button type="button" className="link" style={{ background: 'none', border: 0, padding: 0 }} onClick={() => { switched.current = true; setMode(mode === 'register' ? 'login' : 'register'); }}>
            {mode === 'register' ? 'Se connecter' : 'Créer un compte'}
          </button>
        </p>
      </form>
    </Dialog>
  );
}
