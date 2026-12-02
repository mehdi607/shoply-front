import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Seo from '../components/Seo';
import { useCatalog, useFavorites } from '../context/contexts';

export default function Favorites() {
  const products = useCatalog();
  const favorites = useFavorites();
  const list = [...favorites].map((id) => products.find((p) => p.id === id)).filter(Boolean);

  return (
    <>
      <Seo title="Mes favoris" description="Les produits que vous avez gardés de côté." path="/favoris" noindex />
      <h1 style={{ marginBottom: 8 }}>Mes favoris</h1>
      <p className="muted" style={{ marginBottom: 28 }}>Gardés dans ce navigateur. {list.length} produit{list.length > 1 ? 's' : ''}.</p>
      {list.length ? (
        <div className="products-grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="glass-card empty">
          <h2 style={{ fontSize: '1.2rem' }}>Aucun favori pour le moment</h2>
          <p className="muted">Touchez le cœur sur un produit pour le retrouver ici.</p>
          <Link className="btn btn-primary" to="/">Découvrir le catalogue</Link>
        </div>
      )}
    </>
  );
}
