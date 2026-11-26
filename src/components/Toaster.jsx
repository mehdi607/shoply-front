import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { useShopActions, useToasts } from '../context/contexts';

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info };

function Toast({ toast }) {
  const { dismissToast } = useShopActions();
  const Icon = ICONS[toast.tone];
  const close = () => dismissToast(toast.id);

  useEffect(() => {
    const timer = setTimeout(() => dismissToast(toast.id), toast.undo ? 8000 : 5000);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div className="toast" data-tone={toast.tone}>
      <Icon size={20} aria-hidden="true" />
      <div>
        <strong>{toast.title}</strong>
        <div className="muted">{toast.message}</div>
        {toast.link && <Link className="link" to={toast.link.to} onClick={close} viewTransition>{toast.link.label}</Link>}
      </div>
      {toast.undo && (
        <button type="button" className="link" onClick={() => { toast.undo(); close(); }}>Annuler</button>
      )}
      <button type="button" className="icon-btn" aria-label="Fermer la notification" onClick={close}>
        <X size={16} aria-hidden="true" />
      </button>
    </div>
  );
}

export default function Toaster() {
  const toasts = useToasts();
  return (
    <div className="toaster" role="status" aria-live="polite" aria-atomic="false">
      {toasts.map((t) => <Toast key={t.id} toast={t} />)}
    </div>
  );
}
