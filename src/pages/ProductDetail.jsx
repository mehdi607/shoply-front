import { useEffect, useId, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarClock, ChevronLeft, ChevronRight, RotateCcw, Truck } from 'lucide-react';
import { Badges, Price, Rating, SizePicker } from '../components/Product.parts';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import Seo from '../components/Seo';
import { useAddToCart } from '../components/useAddToCart';
import { useCatalog, useShopActions, useUser } from '../context/contexts';
import { CATEGORIES } from '../data/products';
import { flyToCart } from '../lib/flyToCart';
import { averageRating, deliveryWindow, formatPrice, FREE_SHIPPING_FROM, galleryViews, imageUrl, LOW_STOCK, productPath, sizeGuide } from '../lib/shop';
import { recentProductIds, rememberProduct } from '../lib/recent';
import FavoriteButton from '../components/FavoriteButton';
import NotFound from './NotFound';

// Carrousel : glisser au doigt sur mobile, miniatures et flèches sur ordinateur.
function Gallery({ product, ref }) {
  const views = galleryViews(product);
  const track = useRef(null);
  const [index, setIndex] = useState(0);
  const tall = Boolean(product.images);

  useEffect(() => {
    const el = track.current;
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setIndex(Number(e.target.dataset.index))),
      { root: el, threshold: 0.6 },
    );
    [...el.children].forEach((slide) => observer.observe(slide));
    return () => observer.disconnect();
  }, [views.length]);

  const go = (i) => {
    const target = (i + views.length) % views.length;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.current.scrollTo({ left: target * track.current.clientWidth, behavior: reduced ? 'auto' : 'smooth' });
    setIndex(target);
  };

  return (
    <div className={`gallery ${tall ? 'gallery-tall' : ''}`} ref={ref}>
      <div className="thumbs" role="group" aria-label="Photos du produit">
        {views.map((v, i) => (
          <button key={v.label} type="button" className="thumb" aria-label={v.label} aria-current={i === index} onClick={() => go(i)} onMouseEnter={() => go(i)}>
            <ProductImage src={v.src} crop={v.crop} sizes="76px" />
          </button>
        ))}
      </div>
      <div className="gallery-stage">
        <div
          ref={track}
          className="gallery-track"
          tabIndex={0}
          aria-roledescription="carrousel"
          aria-label={`Photos : ${product.name}`}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
              e.preventDefault();
              go(index + (e.key === 'ArrowRight' ? 1 : -1));
            }
          }}
        >
          {views.map((v, i) => (
            <div key={v.label} className="gallery-slide" data-index={i} data-active={i === index} role="group" aria-roledescription="photo" aria-label={`${i + 1} sur ${views.length}`}>
              <ProductImage src={v.src} crop={v.crop} alt={`${product.name}, ${v.label.toLowerCase()}`} sizes="(max-width: 900px) 100vw, 560px" priority={i === 0} />
            </div>
          ))}
        </div>
        <Badges product={product} />
        <button type="button" className="icon-btn gallery-arrow prev" aria-label="Photo précédente" onClick={() => go(index - 1)}><ChevronLeft size={22} aria-hidden="true" /></button>
        <button type="button" className="icon-btn gallery-arrow next" aria-label="Photo suivante" onClick={() => go(index + 1)}><ChevronRight size={22} aria-hidden="true" /></button>
        <span className="gallery-count num" aria-hidden="true">{index + 1} / {views.length}</span>
      </div>
    </div>
  );
}

function Reviews({ product }) {
  const user = useUser();
  const { addReview, notify } = useShopActions();

  const submit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const comment = data.get('comment').trim();
    if (!comment) return;
    addReview(product.id, {
      id: `${Date.now()}`,
      author: user?.name ?? 'Visiteur anonyme',
      comment,
      rating: Number(data.get('rating')),
    });
    form.reset();
    notify({ tone: 'success', title: 'Avis enregistré', message: 'Il est visible dans ce navigateur.' });
  };

  return (
    <section className="section" id="avis">
      <h2>Avis clients ({product.reviews.length})</h2>
      <div className="reviews">
        <div>
          {product.reviews.length === 0 && <p className="muted">Pas encore d'avis. Partagez le premier.</p>}
          {product.reviews.some((r) => r.demo) && <p className="notice small" style={{ marginBottom: 8 }}>Les avis marqués « Exemple » illustrent la boutique de démonstration : ce ne sont pas des avis de vrais clients.</p>}
          {product.reviews.map((r) => (
            <article key={r.id} className="review">
              <div className="row between"><span className="row" style={{ gap: 8 }}><strong>{r.author}</strong>{r.demo && <span className="badge">Exemple</span>}</span><span className="rating">{r.rating}/5</span></div>
              <p className="muted">{r.comment}</p>
            </article>
          ))}
        </div>
        <form className="glass-card panel stack" onSubmit={submit}>
          <h3>Donner mon avis</h3>
          <label className="field">Note
            <select className="input" name="rating" defaultValue="5">
              {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} sur 5</option>)}
            </select>
          </label>
          <label className="field">Commentaire<textarea className="input" name="comment" rows={4} required maxLength={600} /></label>
          <button className="btn btn-ghost">Publier mon avis</button>
        </form>
      </div>
    </section>
  );
}

function ProductView({ product }) {
  const products = useCatalog();
  const name = useId();
  const gallery = useRef(null);
  const buyButton = useRef(null);
  const [showSticky, setShowSticky] = useState(false);
  const { size, sizeError, setSize, add } = useAddToCart(product);
  const category = CATEGORIES.find((c) => c.slug === product.category);
  const soldOut = product.stock === 0;

  // Même catégorie d'abord, puis prix le plus proche.
  const similar = products
    .filter((p) => p.id !== product.id && p.stock > 0)
    .toSorted((a, b) =>
      (b.category === product.category) - (a.category === product.category)
      || Math.abs(a.price - product.price) - Math.abs(b.price - product.price))
    .slice(0, 4);

  // Vus récemment : lus avant d'enregistrer le produit courant.
  const [recent] = useState(() =>
    recentProductIds().filter((id) => id !== product.id).map((id) => products.find((p) => p.id === id)).filter(Boolean).slice(0, 4));
  useEffect(() => rememberProduct(product.id), [product.id]);
  const guide = sizeGuide(product);
  const [deliveryFrom, deliveryTo] = deliveryWindow();

  // La barre mobile n'apparaît que lorsque le bouton principal sort de l'écran.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setShowSticky(!entry.isIntersecting));
    observer.observe(buyButton.current);
    return () => observer.disconnect();
  }, []);

  const buy = () => {
    if (add()) flyToCart(gallery.current.querySelector('[data-active="true"] img'));
    else if (product.sizes && !size) buyButton.current.scrollIntoView({ block: 'center' });
  };

  const path = productPath(product);
  const site = import.meta.env.VITE_SITE_URL ?? window.location.origin;
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: (product.images ?? [{ src: product.image }]).map((img) => imageUrl(img.src, 1200)),
    sku: String(product.id),
    brand: { '@type': 'Brand', name: product.shop },
    offers: {
      '@type': 'Offer',
      url: site + path,
      priceCurrency: 'EUR',
      price: (product.price / 100).toFixed(2),
      availability: `https://schema.org/${soldOut ? 'OutOfStock' : 'InStock'}`,
      itemCondition: 'https://schema.org/NewCondition',
    },
    // Uniquement avec des avis réels et vérifiés : jamais les avis de démo ou locaux.
    ...(product.reviewsVerified && product.reviews.length && {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: averageRating(product.reviews).toFixed(1), reviewCount: product.reviews.length },
    }),
  };

  return (
    <>
      <Seo title={product.name} description={`${product.description} ${formatPrice(product.price)}.`} path={path} image={imageUrl(product.image, 1200)} jsonLd={jsonLd} />
      <nav className="crumbs" aria-label="Fil d'Ariane">
        <Link to="/">Accueil</Link><span aria-hidden="true">/</span>
        <Link to={`/categorie/${category.slug}`}>{category.label}</Link><span aria-hidden="true">/</span>
        <span aria-current="page">{product.name}</span>
      </nav>

      <div className="product-layout">
        <Gallery product={product} ref={gallery} />
        <div className="buy-box">
          <div className="stack" style={{ gap: 10 }}>
            <span className="muted">{product.shop}</span>
            <h1>{product.name}</h1>
            {product.reviews.length > 0 && <a href="#avis"><Rating reviews={product.reviews} /></a>}
          </div>
          <Price product={product} className="buy-price" />
          <p className="muted">{product.description}</p>
          <SizePicker product={product} value={size} onChange={setSize} error={sizeError} name={name} />
          {guide && (
            <details className="size-guide">
              <summary>Guide des tailles</summary>
              <table>
                <thead><tr><th>Taille</th><th>{guide.label}</th></tr></thead>
                <tbody>{Object.entries(guide.rows).map(([s, v]) => <tr key={s}><td>{s}</td><td className="num">{v}</td></tr>)}</tbody>
              </table>
              <p className="small muted">Entre deux tailles, prenez la plus grande.</p>
            </details>
          )}
          {product.stock > 0 && product.stock <= LOW_STOCK && <p className="small" style={{ color: 'var(--warning)' }}>Plus que {product.stock} en stock</p>}
          <button ref={buyButton} type="button" className="btn btn-primary btn-block" disabled={soldOut} onClick={buy}>
            {soldOut ? 'Épuisé' : 'Ajouter au panier'}
          </button>
          <FavoriteButton product={product} className="btn btn-ghost btn-block fav-wide" withLabel />
          <ul className="perks">
            {!soldOut && <li><CalendarClock size={18} aria-hidden="true" />Livraison estimée entre le {deliveryFrom} et le {deliveryTo}</li>}
            <li><Truck size={18} aria-hidden="true" />Livraison offerte dès {formatPrice(FREE_SHIPPING_FROM)}</li>
            <li><RotateCcw size={18} aria-hidden="true" />Rétractation sous 14 jours</li>
          </ul>
        </div>
      </div>

      <Reviews product={product} />

      <section className="section">
        <h2>Produits similaires</h2>
        <div className="products-grid">{similar.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      {recent.length > 0 && (
        <section className="section">
          <h2>Vus récemment</h2>
          <div className="products-grid">{recent.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </section>
      )}

      <div className="sticky-buy" data-visible={showSticky}>
        <Price product={product} />
        <button type="button" className="btn btn-primary" disabled={soldOut} onClick={buy}>{soldOut ? 'Épuisé' : 'Ajouter au panier'}</button>
      </div>
    </>
  );
}

export default function ProductDetail() {
  const { handle } = useParams();
  const products = useCatalog();
  // "/produit/4" (ancienne URL) et "/produit/4-montre-connectee-sport" fonctionnent.
  const id = Number(/^(\d+)(?:-|$)/.exec(handle)?.[1]);
  const product = products.find((p) => p.id === id);
  if (!product) return <NotFound title="Produit introuvable" />;
  // key : taille, galerie et formulaires repartent à zéro d'un produit à l'autre.
  return <ProductView key={product.id} product={product} />;
}
