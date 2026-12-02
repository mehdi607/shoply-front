import { CATEGORIES } from '../data/products';
import { deliveryWindow, formatPrice, FREE_SHIPPING_FROM, normalize, SHIPPING_FEE } from './shop';

// Assistant à règles (sans IA) : il reconnaît quelques sujets et cherche dans le vrai catalogue.
export const SUGGESTIONS = ['Trouver un cadeau', 'Casque à moins de 100 €', 'Délais de livraison', 'Retourner un article', 'Suivre ma commande'];

const STOP = new Set('je tu il un une des de du la le les et ou a au aux pour avec sans moi mon ma mes cherche voudrais veux voir montre trouve trouver quel quelle quels quelles est sont pas cher chere moins plus euros euro eur prix un peu tres bien bon bonne idee idees svp merci'.split(' '));
const CATEGORY_WORDS = {
  audio: ['audio', 'son', 'musique', 'casque', 'ecouteur', 'ecouteurs', 'enceinte'],
  photo: ['photo', 'appareil', 'camera', 'objectif', 'trepied'],
  accessoires: ['accessoire', 'accessoires', 'montre', 'sac', 'lunettes', 'portefeuille', 'casquette'],
  vetements: ['vetement', 'vetements', 'habit', 'habits', 'tshirt', 't-shirt', 'sweat', 'veste', 'jean', 'robe', 'baskets', 'chaussures'],
  maison: ['maison', 'deco', 'decoration', 'lampe', 'canape', 'plante', 'bougie', 'tasse'],
};

const has = (text, ...words) => words.some((w) => text.includes(w));

// Mots entiers (pluriel accepté) : « casque » ne doit pas trouver « casquette ».
function matchProducts(products, words) {
  const patterns = words.map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[^a-z0-9-]/g, '')}s?($|[^a-z0-9])`));
  return products.filter((p) => {
    const hay = normalize(`${p.name} ${p.shop} ${p.category}`);
    return patterns.every((re) => re.test(hay));
  });
}

export function answer(question, { products, user }) {
  const text = normalize(question);
  const [from, to] = deliveryWindow();

  if (!text) return { text: 'Posez-moi une question, ou choisissez une suggestion.' };
  if (/^(bonjour|salut|hello|coucou|bonsoir)\b/.test(text)) {
    return { text: 'Bonjour ! Je peux vous aider à trouver un produit, ou répondre sur la livraison, les retours et vos commandes.' };
  }
  if (has(text, 'livraison', 'livrer', 'delai', 'expedi', 'recevoir', 'quand')) {
    return { text: `Livraison en 2 à 4 jours ouvrés : une commande passée aujourd'hui arrive entre le ${from} et le ${to}, et la livraison est offerte dès ${formatPrice(FREE_SHIPPING_FROM)} d'achat, sinon ${formatPrice(SHIPPING_FEE)}.`, link: { to: '/infos/livraison-retours', label: 'Livraison et retours' } };
  }
  if (has(text, 'retour', 'rembours', 'retract', 'echange', 'renvoyer')) {
    return { text: 'Vous avez 14 jours après réception pour changer d’avis et renvoyer un article dans son état d’origine.', link: { to: '/infos/livraison-retours', label: 'Voir les conditions' } };
  }
  if (has(text, 'commande', 'suivi', 'suivre', 'colis')) {
    return user
      ? { text: 'Vos commandes et leur détail sont dans « Mes commandes ».', link: { to: '/commandes', label: 'Mes commandes' } }
      : { text: 'Connectez-vous (icône en haut à droite) pour retrouver vos commandes. Le récapitulatif a aussi été envoyé par e-mail.' };
  }
  if (has(text, 'paiement', 'payer', 'carte', 'paypal')) {
    return { text: 'Shoply est une boutique de démonstration : la commande est enregistrée et confirmée par e-mail, mais aucun paiement n’est encaissé.' };
  }
  if (has(text, 'taille', 'mesure', 'pointure')) {
    return { text: 'Chaque vêtement a un « Guide des tailles » sous le choix de taille. Entre deux tailles, prenez la plus grande.' };
  }
  if (has(text, 'humain', 'conseiller', 'contact', 'joindre', 'parler')) {
    return { text: 'Je suis un assistant automatique. Pour parler à quelqu’un, utilisez le contact indiqué dans les informations de la boutique.', link: { to: '/infos/mentions-legales', label: 'Nous contacter' } };
  }

  // Recherche de produits
  const max = Number(text.match(/(?:moins de|max(?:imum)?|sous|<)\s*(\d+)/)?.[1]) || null;
  const cheap = has(text, 'pas cher', 'petit prix', 'economique', 'budget');
  const gift = has(text, 'cadeau', 'offrir', 'idee');
  const category = Object.entries(CATEGORY_WORDS).find(([, words]) => words.some((w) => text.split(/\s+/).includes(w)))?.[0];
  const words = text.replace(/\d+/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !STOP.has(w));

  let list = products.filter((p) => p.stock > 0);
  const found = words.length ? matchProducts(list, words) : [];
  if (found.length) list = found;
  else if (category) list = list.filter((p) => p.category === category);
  else if (!gift && !cheap && !max) {
    return { text: 'Je n’ai pas bien compris. Essayez par exemple « montre », « robe », « casque à moins de 100 € » ou « délais de livraison ».' };
  }
  if (max) list = list.filter((p) => p.price <= max * 100);
  if (cheap) list = list.toSorted((a, b) => a.price - b.price);
  if (gift && !found.length && !category) list = list.filter((p) => p.price <= 15000).toSorted((a, b) => b.reviews.length - a.reviews.length);

  if (!list.length) return { text: `Je n’ai trouvé aucun produit${max ? ` à moins de ${max} €` : ''}. Essayez un autre mot ou un budget plus large.` };
  const label = CATEGORIES.find((c) => c.slug === category)?.label;
  return {
    text: gift && !found.length ? 'Quelques idées de cadeaux appréciés :' : `Voici ${list.length > 3 ? 'quelques' : 'les'} produits${label ? ` (${label})` : ''}${max ? ` à moins de ${max} €` : ''} :`,
    products: list.slice(0, 3),
  };
}
