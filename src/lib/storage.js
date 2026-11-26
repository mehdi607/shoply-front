const PREFIX = 'shoply:v2:';

// Toute lecture est validée : un JSON corrompu ou une navigation privée ne plante jamais l'app.
export function load(key, fallback, isValid) {
  try {
    const value = JSON.parse(localStorage.getItem(PREFIX + key));
    return value !== null && isValid(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // Quota atteint ou stockage bloqué : l'état reste en mémoire.
  }
}

export const storageKey = (key) => PREFIX + key;
