export default function RouteError() {
  return (
    <main className="container page empty">
      <title>Erreur | Shoply</title>
      <h1>Cette page n'a pas pu s'afficher</h1>
      <p className="muted">Vérifiez votre connexion, puis rechargez. Votre panier est conservé.</p>
      <button className="btn btn-primary" onClick={() => window.location.reload()}>Recharger la page</button>
    </main>
  );
}
