import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import { PRODUCTS } from '../data/products';
import { api } from '../lib/api';
import { computeTotals, lineKey } from '../lib/shop';
import { load, save, storageKey } from '../lib/storage';
import { ActionsContext, CartContext, CartDrawerContext, CatalogContext, FavoritesContext, ToastContext, UserContext } from './contexts';

const EMPTY_CART = { items: [], promoCode: null };
const byId = new Map(PRODUCTS.map((p) => [p.id, p]));
const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v);
const isCart = (v) => isObject(v) && Array.isArray(v.items);

const stockUsed = (items, productId, exceptKey) =>
  items.reduce((sum, i) => (i.productId === productId && i.key !== exceptKey ? sum + i.quantity : sum), 0);

// Le panier ne stocke que des références : prix et noms viennent toujours du catalogue.
function sanitize(raw) {
  const items = [];
  for (const item of raw.items) {
    if (!isObject(item)) continue;
    const product = byId.get(item.productId);
    if (!product || !Number.isInteger(item.quantity)) continue;
    const size = item.size ?? null;
    if (product.sizes ? !product.sizes.includes(size) : size !== null) continue;
    const key = lineKey(product.id, size);
    if (items.some((i) => i.key === key)) continue;
    const quantity = Math.min(item.quantity, product.stock - stockUsed(items, product.id));
    if (quantity > 0) items.push({ key, productId: product.id, size, quantity });
  }
  return { items, promoCode: typeof raw.promoCode === 'string' ? raw.promoCode : null };
}

function cartReducer(state, action) {
  switch (action.type) {
    case 'add': {
      const { productId, size, quantity } = action;
      const product = byId.get(productId);
      const free = product.stock - stockUsed(state.items, productId);
      const accepted = Math.min(quantity, free);
      if (accepted <= 0) return state;
      const key = lineKey(productId, size);
      const exists = state.items.some((i) => i.key === key);
      return {
        ...state,
        items: exists
          ? state.items.map((i) => (i.key === key ? { ...i, quantity: i.quantity + accepted } : i))
          : [...state.items, { key, productId, size, quantity: accepted }],
      };
    }
    case 'setQuantity': {
      const line = state.items.find((i) => i.key === action.key);
      if (!line) return state;
      const max = byId.get(line.productId).stock - stockUsed(state.items, line.productId, line.key);
      const quantity = Math.max(1, Math.min(action.quantity, max));
      return { ...state, items: state.items.map((i) => (i.key === action.key ? { ...i, quantity } : i)) };
    }
    case 'remove':
      return { ...state, items: state.items.filter((i) => i.key !== action.key) };
    case 'promo':
      return { ...state, promoCode: action.code };
    case 'replace':
      return sanitize(action.cart);
    case 'clear':
      return EMPTY_CART;
    default:
      return state;
  }
}

export function ShopProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, null, () => sanitize(load('cart', EMPTY_CART, isCart)));
  // Compte client : la session est un cookie HttpOnly, le navigateur ne voit jamais le mot de passe.
  const [user, setUser] = useState(null);
  const [localReviews, setLocalReviews] = useState(() => load('reviews', {}, isObject));
  const [toasts, setToasts] = useState([]);
  const [favorites, setFavorites] = useState(() => load('favorites', [], Array.isArray).filter((id) => byId.has(id)));
  const [cartOpen, setCartOpen] = useState(false);
  const cartRef = useRef(cart);

  useLayoutEffect(() => {
    cartRef.current = cart;
  }, [cart]);

  useEffect(() => save('cart', cart), [cart]);
  useEffect(() => {
    api('/auth/me').then((data) => setUser(data.user)).catch(() => {});
    try { localStorage.removeItem(storageKey('user')); } catch { /* ancien profil local, plus utilisé */ }
  }, []);
  useEffect(() => save('reviews', localReviews), [localReviews]);
  useEffect(() => save('favorites', favorites), [favorites]);

  // Synchronisation entre onglets.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === storageKey('cart')) dispatch({ type: 'replace', cart: load('cart', EMPTY_CART, isCart) });
      if (e.key === storageKey('reviews')) setLocalReviews(load('reviews', {}, isObject));
      if (e.key === storageKey('favorites')) setFavorites(load('favorites', [], Array.isArray).filter((id) => byId.has(id)));
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const actions = useMemo(() => {
    const dismissToast = (id) => setToasts((list) => list.filter((t) => t.id !== id));
    const notify = (toast) => setToasts((list) => [...list.slice(-2), { id: crypto.randomUUID?.() ?? String(Math.random()), ...toast }]);

    return {
      notify,
      dismissToast,
      // Renvoie true si au moins un article a été ajouté.
      addToCart(product, { size = null, quantity = 1 } = {}) {
        const free = product.stock - stockUsed(cartRef.current.items, product.id);
        if (free <= 0) {
          notify({ tone: 'error', title: 'Stock maximum atteint', message: product.name });
          return false;
        }
        dispatch({ type: 'add', productId: product.id, size, quantity });
        if (free < quantity) notify({ tone: 'info', title: `Ajouté : ${free} (stock restant)`, message: product.name });
        // Le tiroir s'ouvre après l'animation de l'article qui vole vers le panier.
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        setTimeout(() => setCartOpen(true), reduced ? 0 : 600);
        return true;
      },
      setQuantity: (key, quantity) => dispatch({ type: 'setQuantity', key, quantity }),
      removeFromCart(key) {
        const line = cartRef.current.items.find((i) => i.key === key);
        if (!line) return;
        dispatch({ type: 'remove', key });
        notify({
          tone: 'info',
          title: 'Article retiré',
          message: byId.get(line.productId).name,
          undo: () => dispatch({ type: 'add', ...line }),
        });
      },
      openCart: () => setCartOpen(true),
      closeCart: () => setCartOpen(false),
      toggleFavorite: (productId) =>
        setFavorites((list) => (list.includes(productId) ? list.filter((id) => id !== productId) : [productId, ...list])),
      applyPromo: (code) => dispatch({ type: 'promo', code }),
      clearCart: () => dispatch({ type: 'clear' }),
      // Comptes clients : voir server/api.js.
      async register(fields) {
        const { user: created } = await api('/auth/register', fields);
        setUser(created);
        notify({ tone: 'success', title: 'Compte créé', message: `Bienvenue ${created.name}` });
      },
      async login(fields) {
        const { user: logged } = await api('/auth/login', fields);
        setUser(logged);
        notify({ tone: 'success', title: 'Connecté', message: `Bonjour ${logged.name}` });
      },
      async logout() {
        await api('/auth/logout', {}).catch(() => {});
        setUser(null);
        notify({ tone: 'info', title: 'Déconnecté', message: 'À bientôt sur Shoply' });
      },
      addReview: (productId, review) =>
        setLocalReviews((all) => ({ ...all, [productId]: [review, ...(Array.isArray(all[productId]) ? all[productId] : [])] })),
    };
  }, []);

  const products = useMemo(
    () => PRODUCTS.map((p) => {
      const extra = localReviews[p.id];
      return Array.isArray(extra) && extra.length ? { ...p, reviews: [...extra, ...p.reviews] } : p;
    }),
    [localReviews],
  );

  const cartValue = useMemo(() => {
    const lines = cart.items.map((i) => {
      const product = byId.get(i.productId);
      return { ...i, product, max: product.stock - stockUsed(cart.items, product.id, i.key) };
    });
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.quantity, 0),
      promoCode: cart.promoCode,
      ...computeTotals(lines, cart.promoCode),
    };
  }, [cart]);

  const userValue = useMemo(() => ({ user }), [user]);
  const favoritesValue = useMemo(() => new Set(favorites), [favorites]);
  const drawerValue = useMemo(() => ({ open: cartOpen }), [cartOpen]);

  return (
    <ActionsContext value={actions}>
      <CatalogContext value={products}>
        <UserContext value={userValue}>
          <CartContext value={cartValue}>
            <FavoritesContext value={favoritesValue}>
              <CartDrawerContext value={drawerValue}>
                <ToastContext value={toasts}>{children}</ToastContext>
              </CartDrawerContext>
            </FavoritesContext>
          </CartContext>
        </UserContext>
      </CatalogContext>
    </ActionsContext>
  );
}
