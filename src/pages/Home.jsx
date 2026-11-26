import { useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Lock, RotateCcw, Truck } from 'lucide-react';
import { Price } from '../components/Product.parts';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import Seo from '../components/Seo';
import { useCatalog } from '../context/contexts';
import { CATEGORIES } from '../data/products';
import { formatPrice, FREE_SHIPPING_FROM, productPath, searchProducts } from '../lib/shop';
import NotFound from './NotFound';

const PRICE_RANGES = [
  { id: '0-50', label: 'Moins de 50 €', min: 0, max: 4999 },
  { id: '50-100', label: '50 à 100 €', min: 5000, max: 9999 },
  { id: '100', label: '100 € et plus', min: 10000, max: Infinity },
];
const SORTS = {
  asc: (a, b) => a.price - b.price,
  desc: (a, b) => b.price - a.price,
};

function Hero({ product }) {
  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Le bon objet, choisi une fois pour toutes.</h1>
        <p className="muted">Audio, photo, mode et maison : une sélection courte, pour comparer moins et choisir mieux.</p>
        <div className="row" style={{ flexWrap: 'wrap' }}>
          <a className="btn btn-primary" href="#catalogue">Voir la sélection</a>
          <Link className="btn btn-ghost" to="/?offres=1#catalogue">Voir les offres</Link>
        </div>
      </div>
      <div className="hero-media">
        <ProductImage src={product.image} alt={product.name} sizes="(max-width: 900px) 100vw, 520px" priority />
        <Link className="hero-caption row between" to={productPath(product)} viewTransition>
          <strong>{product.name}</strong><Price product={product} />
        </Link>
      </div>
    </section>
  );
}

// Engagements à confirmer avant mise en ligne.
function Trust() {
  return (
    <ul className="trust">
      <li><Truck size={22} aria-hidden="true" /><div><strong>Livraison offerte</strong><span className="small muted">Dès {formatPrice(FREE_SHIPPING_FROM)} d'achat</span></div></li>
      <li><RotateCcw size={22} aria-hidden="true" /><div><strong>Rétractation sous 14 jours</strong><span className="small muted">Pour changer d'avis sereinement</span></div></li>
      <li><Lock size={22} aria-hidden="true" /><div><strong>Paiement sécurisé</strong><span className="small muted">Aucune carte stockée par Shoply</span></div></li>
    </ul>
  );
}

export default function Home() {
  const { slug } = useParams();
  const products = useCatalog();
  // L'URL est la source de vérité : filtres partageables et compatibles retour arrière.
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const prix = params.get('prix');
  const tri = params.get('tri') ?? '';
  const offres = params.get('offres') === '1';
  const category = CATEGORIES.find((c) => c.slug === slug);

  const results = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.id === prix);
    const list = (q ? searchProducts(products, q) : products).filter((p) =>
      (!slug || p.category === slug)
      && (!range || (p.price >= range.min && p.price <= range.max))
      && (!offres || p.compareAt));
    return Object.hasOwn(SORTS, tri) ? list.toSorted(SORTS[tri]) : list;
  }, [products, q, prix, tri, offres, slug]);

  if (slug && !category) return <NotFound title="Catégorie introuvable" />;

  const setFilter = (key, value) =>
    setParams((prev) => {
      const next = new URLSearchParams(prev);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true, preventScrollReset: true });

  const filtered = Boolean(q || prix || tri || offres);
  const title = category ? category.label : q ? `Résultats pour « ${q} »` : 'Catalogue';
  const showHero = !slug && !q;
  const Heading = showHero ? 'h2' : 'h1';
  const search = params.toString() ? `?${params}` : '';

  return (
    <>
      <Seo
        title={title}
        description={category ? `Découvrez la sélection ${category.label} de Shoply.` : 'Shoply : une sélection audio, photo, mode et maison.'}
        path={slug ? `/categorie/${slug}` : '/'}
        noindex={Boolean(q)}
      />
      {showHero && <><Hero product={products[0]} /><Trust /></>}

      <section id="catalogue" className={showHero ? 'section' : ''}>
        <Heading style={{ marginBottom: 24 }}>{title}</Heading>
        <div className="filters">
          <nav className="chips" aria-label="Filtrer par catégorie">
            <Link className="chip" to={`/${search}`} aria-current={!slug ? 'page' : undefined} preventScrollReset>Tout</Link>
            {CATEGORIES.map((c) => (
              <Link key={c.slug} className="chip" to={`/categorie/${c.slug}${search}`} aria-current={slug === c.slug ? 'page' : undefined} preventScrollReset>{c.label}</Link>
            ))}
          </nav>
          <div className="filters-row">
            <div className="chips" role="group" aria-label="Filtrer par prix">
              {PRICE_RANGES.map((r) => (
                <button key={r.id} type="button" className="chip" aria-pressed={prix === r.id} onClick={() => setFilter('prix', prix === r.id ? null : r.id)}>{r.label}</button>
              ))}
              <button type="button" className="chip" aria-pressed={offres} onClick={() => setFilter('offres', offres ? null : '1')}>En promotion</button>
            </div>
            <select className="input select" aria-label="Trier les produits" value={tri} onChange={(e) => setFilter('tri', e.target.value)}>
              <option value="">Notre sélection</option>
              <option value="asc">Prix croissant</option>
              <option value="desc">Prix décroissant</option>
            </select>
          </div>
          <div className="row small muted">
            <span role="status">{results.length} produit{results.length > 1 ? 's' : ''}</span>
            {filtered && <Link className="link" to={slug ? `/categorie/${slug}` : '/'} preventScrollReset>Réinitialiser</Link>}
          </div>
        </div>

        {results.length ? (
          <div className="products-grid">{results.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="glass-card empty">
            <h3>Aucun produit ne correspond</h3>
            <p className="muted">Retirez un filtre ou essayez un mot plus général.</p>
            <Link className="btn btn-primary" to="/" preventScrollReset>Tout afficher</Link>
          </div>
        )}
      </section>
    </>
  );
}
