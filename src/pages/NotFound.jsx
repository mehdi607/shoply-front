import { Link } from 'react-router-dom';
import Seo from '../components/Seo';
import { CATEGORIES } from '../data/products';

export default function NotFound({ title = 'Page introuvable' }) {
  return (
    <div className="empty">
      <Seo title={title} description="Cette page n'existe pas." path="/404" noindex />
      <h1>{title}</h1>
      <p className="muted">Le lien a changé ou n'existe plus. Reprenez par une catégorie.</p>
      <div className="chips" style={{ justifyContent: 'center' }}>
        {CATEGORIES.map((c) => <Link key={c.slug} className="chip" to={`/categorie/${c.slug}`}>{c.label}</Link>)}
      </div>
      <Link className="btn btn-primary" to="/">Voir tout le catalogue</Link>
    </div>
  );
}
