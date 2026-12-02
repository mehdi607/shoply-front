import { load, save } from './storage';

const KEY = 'recent';
const MAX = 8;

// Produits vus récemment, gardés dans ce navigateur uniquement.
export function rememberProduct(id) {
  const list = load(KEY, [], Array.isArray).filter((x) => x !== id);
  save(KEY, [id, ...list].slice(0, MAX));
}

export const recentProductIds = () => load(KEY, [], Array.isArray);
