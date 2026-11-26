// Fonctions pures : testables sans React.
export const FREE_SHIPPING_FROM = 5000;
export const SHIPPING_FEE = 490;
export const LOW_STOCK = 5;

// DÉMO : en production, codes et totaux doivent être recalculés côté serveur.
const PROMOS = {
  BIENVENUE10: { percent: 10 },
  SHOPLY15: { amount: 1500, min: 10000 },
};

const euro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
export const formatPrice = (cents) => euro.format(cents / 100);

export const normalize = (text) =>
  text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();

export const productPath = (p) =>
  `/produit/${p.id}-${normalize(p.name).replace(/[^a-z0-9]+/g, '-')}`;

export const imageUrl = (src, width, extra = '') =>
  `${src}?auto=format&fit=crop&q=75&w=${width}${extra}`;

const DETAIL = '&ar=1:1&crop=focalpoint&fp-x=.5&fp-y=.5&fp-z=1.8';

// Photos de la galerie : la série du vêtement, puis un gros plan de la première photo.
// Sans série, une photo et deux recadrages de détail.
export function galleryViews(product) {
  if (product.images?.length > 1) {
    return [
      ...product.images.map((img) => ({ ...img, crop: '' })),
      { src: product.images[0].src, label: 'Détail', crop: '&ar=1:1&crop=focalpoint&fp-x=.5&fp-y=.38&fp-z=2.2' },
    ];
  }
  return [
    { src: product.image, label: "Vue d'ensemble", crop: '' },
    { src: product.image, label: 'Détail central', crop: DETAIL },
    { src: product.image, label: 'Détail haut', crop: '&ar=1:1&crop=focalpoint&fp-x=.5&fp-y=.3&fp-z=2.2' },
  ];
}

export const lineKey = (productId, size) => `${productId}:${size ?? ''}`;

export function searchProducts(products, query) {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return products.filter((p) => {
    const haystack = normalize(`${p.name} ${p.shop} ${p.category}`);
    return words.every((word) => haystack.includes(word));
  });
}

export function averageRating(reviews) {
  return reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;
}

export function checkPromo(code, subtotal) {
  const key = code.trim().toUpperCase();
  const promo = Object.hasOwn(PROMOS, key) ? PROMOS[key] : null;
  if (!promo) return { ok: false, message: "Ce code n'existe pas." };
  if (promo.min && subtotal < promo.min) {
    return { ok: false, message: `Ce code s'applique dès ${formatPrice(promo.min)} d'achat.` };
  }
  return {
    ok: true,
    code: key,
    discount: Math.min(subtotal, promo.percent ? Math.round((subtotal * promo.percent) / 100) : promo.amount),
  };
}

export function computeTotals(lines, promoCode) {
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);
  const promo = promoCode ? checkPromo(promoCode, subtotal) : null;
  const discount = promo?.ok ? promo.discount : 0;
  const net = subtotal - discount;
  const shipping = lines.length === 0 || net >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
  return {
    subtotal,
    discount,
    promoError: promo && !promo.ok ? promo.message : null,
    shipping,
    total: net + shipping,
    missing: Math.max(0, FREE_SHIPPING_FROM - net),
    progress: Math.min(100, (net / FREE_SHIPPING_FROM) * 100),
  };
}
