// Appels à l'API du serveur. Le cookie de session est envoyé automatiquement (même origine).
export async function api(path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, body === undefined
      ? { credentials: 'same-origin' }
      : { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  } catch {
    throw new Error('Serveur injoignable. Vérifiez votre connexion.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? 'Une erreur est survenue.');
  return data;
}
