import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User } from 'lucide-react';
import { useCart, useFavorites, useShopActions, useUser } from '../context/contexts';
import { CATEGORIES } from '../data/products';
import { FREE_SHIPPING_FROM, formatPrice } from '../lib/shop';
import Dialog from './Dialog';
import ProfileDialog from './ProfileDialog';
import SearchDialog from './SearchDialog';
import ThemeToggle from './ThemeToggle';

// Isolé : seul ce bouton se re-rend quand le panier change.
function CartButton() {
  const { count } = useCart();
  const { openCart } = useShopActions();
  return (
    <button type="button" className="icon-btn" data-cart-target aria-haspopup="dialog" aria-label={`Ouvrir le panier, ${count} article${count > 1 ? 's' : ''}`} onClick={openCart}>
      <ShoppingBag size={21} aria-hidden="true" />
      {count > 0 && <span key={count} className="cart-count num" aria-hidden="true">{count > 99 ? '99+' : count}</span>}
    </button>
  );
}

function FavoritesLink() {
  const favorites = useFavorites();
  return (
    <Link to="/favoris" className="icon-btn" aria-label={`Favoris, ${favorites.size} produit${favorites.size > 1 ? 's' : ''}`} viewTransition>
      <Heart size={20} aria-hidden="true" />
      {favorites.size > 0 && <span className="cart-count num" aria-hidden="true">{favorites.size}</span>}
    </Link>
  );
}

const isMac = /mac|iphone|ipad/i.test(navigator.userAgent);

export default function Navbar() {
  const user = useUser();
  const [open, setOpen] = useState(null); // 'search' | 'menu' | 'profile'
  const close = () => setOpen(null);

  useEffect(() => {
    const onKey = (e) => {
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
      const shortcut = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k';
      const slash = e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey;
      if (!shortcut && !slash) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      setOpen('search');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <div className="promo-bar">Livraison offerte dès {formatPrice(FREE_SHIPPING_FROM)} d'achat</div>
      <header className="header">
        <div className="container header-inner">
          <button type="button" className="icon-btn only-mobile" aria-label="Ouvrir le menu" aria-haspopup="dialog" onClick={() => setOpen('menu')}>
            <Menu size={22} aria-hidden="true" />
          </button>
          <Link to="/" className="logo" viewTransition>Shoply</Link>
          <nav className="nav-links" aria-label="Catégories">
            {CATEGORIES.map((c) => <NavLink key={c.slug} to={`/categorie/${c.slug}`} viewTransition>{c.label}</NavLink>)}
          </nav>
          <button type="button" className="search-trigger" aria-label="Rechercher un produit" aria-keyshortcuts="Meta+K Control+K /" onClick={() => setOpen('search')}>
            <Search size={19} aria-hidden="true" /><span>Rechercher</span><kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <ThemeToggle className="icon-btn desktop-only" />
          <button type="button" className="icon-btn" style={{ width: 'auto', minWidth: 44, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }} aria-label={user ? `Compte de ${user.name}` : 'Se connecter ou créer un compte'} onClick={() => setOpen('profile')}>
            <User size={21} aria-hidden="true" />
            {user && <span className="small desktop-only user-name">{user.name}</span>}
          </button>
          <FavoritesLink />
          <CartButton />
        </div>
      </header>

      {open === 'search' && <SearchDialog onClose={close} />}
      {open === 'profile' && <ProfileDialog onClose={close} />}
      {open === 'menu' && (
        <Dialog title="Menu" onClose={close} variant="dialog-drawer">
          <nav className="drawer-links" aria-label="Menu principal">
            <Link to="/" onClick={close}>Tout le catalogue</Link>
            {CATEGORIES.map((c) => <Link key={c.slug} to={`/categorie/${c.slug}`} onClick={close}>{c.label}</Link>)}
            <Link to="/favoris" onClick={close}>Mes favoris</Link>
            <Link to="/panier" onClick={close}>Panier</Link>
            <ThemeToggle className="" withLabel />
            <button type="button" onClick={() => setOpen('profile')}>{user ? 'Mon compte' : 'Se connecter'}</button>
          </nav>
        </Dialog>
      )}
    </>
  );
}
