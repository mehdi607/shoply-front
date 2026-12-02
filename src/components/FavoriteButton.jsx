import { Heart } from 'lucide-react';
import { useFavorites, useShopActions } from '../context/contexts';

export default function FavoriteButton({ product, className = 'icon-btn fav-btn', withLabel = false }) {
  const favorites = useFavorites();
  const { toggleFavorite } = useShopActions();
  const active = favorites.has(product.id);
  return (
    <button
      type="button"
      className={className}
      aria-pressed={active}
      aria-label={withLabel ? undefined : `${active ? 'Retirer des' : 'Ajouter aux'} favoris : ${product.name}`}
      onClick={() => toggleFavorite(product.id)}
    >
      <Heart size={18} aria-hidden="true" className="heart" />
      {withLabel && (active ? 'Dans vos favoris' : 'Ajouter aux favoris')}
    </button>
  );
}
