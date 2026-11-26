import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// <dialog> natif : piège de focus, Échap et retour du focus fournis par le navigateur.
export default function Dialog({ title, onClose, variant = '', hideTitle = false, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    const overflow = document.documentElement.style.overflow;
    if (!dialog.open) dialog.showModal();
    // React n'émet pas l'attribut autofocus : sans ceci, showModal() cible « Fermer ».
    dialog.querySelector('[data-autofocus]')?.focus();
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.documentElement.style.overflow = overflow;
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      className={`dialog ${variant}`}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="dialog-body">
        <div className="dialog-head">
          <h2 id={titleId} className={hideTitle ? 'sr-only' : ''}>{title}</h2>
          <button type="button" className="icon-btn" aria-label="Fermer" onClick={onClose} style={{ marginLeft: 'auto' }}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
