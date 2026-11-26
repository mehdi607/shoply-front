import { useDeferredValue, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCatalog } from '../context/contexts';
import { productPath, searchProducts } from '../lib/shop';
import Dialog from './Dialog';
import { Price } from './Product.parts';
import ProductImage from './ProductImage';

export default function SearchDialog({ onClose }) {
  const products = useCatalog();
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const deferred = useDeferredValue(query);
  const results = useMemo(
    () => (deferred.trim() ? searchProducts(products, deferred).slice(0, 6) : []),
    [products, deferred],
  );
  const index = Math.min(active, results.length - 1);

  const go = (to) => {
    onClose();
    navigate(to, { viewTransition: true });
  };

  const onKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && results.length) {
      e.preventDefault();
      setActive((index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
    }
    if (e.key === 'Enter' && query.trim()) {
      e.preventDefault();
      // Entrée pressée avant la mise à jour différée : on passe par la page de résultats.
      const fresh = deferred === query && results[index];
      go(fresh ? productPath(results[index]) : `/?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <Dialog title="Rechercher" onClose={onClose} variant="dialog-top">
      <input
        className="input"
        type="search"
        data-autofocus
        role="combobox"
        aria-label="Rechercher un produit"
        aria-expanded={results.length > 0}
        aria-controls={listId}
        aria-activedescendant={results.length ? `${listId}-${index}` : undefined}
        aria-autocomplete="list"
        autoComplete="off"
        placeholder="Casque, sac, baskets…"
        value={query}
        onChange={(e) => { setQuery(e.target.value); setActive(0); }}
        onKeyDown={onKeyDown}
      />
      <ul className="search-list" id={listId} role="listbox" aria-label="Produits">
        {results.map((p, i) => (
          <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === index} className="search-option" onMouseMove={() => setActive(i)} onClick={() => go(productPath(p))}>
            <ProductImage src={p.image} sizes="48px" />
            <span style={{ flex: 1 }}>{p.name}</span>
            <Price product={p} />
          </li>
        ))}
      </ul>
      <p className="small muted" role="status">
        {deferred.trim() && !results.length && `Aucun produit pour « ${deferred} ».`}
      </p>
      {results.length > 0 && (
        <button type="button" className="btn btn-ghost btn-block" style={{ marginTop: 12 }} onClick={() => go(`/?q=${encodeURIComponent(query.trim())}`)}>
          Voir tous les résultats
        </button>
      )}
    </Dialog>
  );
}
