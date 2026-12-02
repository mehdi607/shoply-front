import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/products';
import { LEGAL_PAGES } from '../data/legal';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div className="stack" style={{ gap: 10 }}>
          <span className="logo">Shoply</span>
          <p className="small muted">Une sélection courte d'objets choisis, livrés en 2 à 4 jours ouvrés.</p>
        </div>
        <nav aria-label="Catégories">
          <h2>Boutique</h2>
          <ul>{CATEGORIES.map((c) => <li key={c.slug}><Link to={`/categorie/${c.slug}`}>{c.label}</Link></li>)}</ul>
        </nav>
        <nav aria-label="Aide">
          <h2>Aide</h2>
          <ul>
            <li><Link to="/infos/livraison-retours">Livraison et retours</Link></li>
            <li><Link to="/favoris">Mes favoris</Link></li>
            <li><Link to="/panier">Mon panier</Link></li>
          </ul>
        </nav>
        <nav aria-label="Informations légales">
          <h2>Légal</h2>
          <ul>{LEGAL_PAGES.filter((p) => p.slug !== 'livraison-retours').map((p) => <li key={p.slug}><Link to={`/infos/${p.slug}`}>{p.title}</Link></li>)}</ul>
        </nav>
      </div>
      <div className="container footer-bottom small muted">© {new Date().getFullYear()} Shoply. Prix affichés TTC.</div>
    </footer>
  );
}
