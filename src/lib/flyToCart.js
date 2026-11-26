// Anime une miniature vers l'icône panier avec la Web Animations API.
// Uniquement transform/opacity ; will-change n'existe que le temps du vol.
export function flyToCart(sourceImage) {
  const target = document.querySelector('[data-cart-target]');
  if (!target) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !sourceImage) return;

  const size = 56;
  const from = sourceImage.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const startX = from.left + from.width / 2 - size / 2;
  const startY = from.top + from.height / 2 - size / 2;
  const dx = to.left + to.width / 2 - size / 2 - startX;
  const dy = to.top + to.height / 2 - size / 2 - startY;

  const ghost = document.createElement('img');
  ghost.src = sourceImage.currentSrc || sourceImage.src;
  ghost.alt = '';
  ghost.className = 'flying-item';
  ghost.style.left = `${startX}px`;
  ghost.style.top = `${startY}px`;
  document.body.append(ghost);

  const flight = ghost.animate(
    [
      { transform: 'translate3d(0,0,0) scale(1)', opacity: 1 },
      { transform: `translate3d(${dx * 0.5}px, ${dy * 0.5 - 70}px, 0) scale(.8)`, opacity: 1, offset: 0.5 },
      { transform: `translate3d(${dx}px, ${dy}px, 0) scale(.25)`, opacity: 0.3 },
    ],
    { duration: 650, easing: 'cubic-bezier(.4,0,.2,1)' },
  );
  flight.finished
    .then(() => target.animate(
      [{ transform: 'scale(1)' }, { transform: 'scale(1.2)' }, { transform: 'scale(1)' }],
      { duration: 300, easing: 'ease-out' },
    ))
    .catch(() => {})
    .finally(() => ghost.remove());
}
