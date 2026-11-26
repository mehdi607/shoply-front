import { useState } from 'react';
import { useShopActions } from '../context/contexts';

// Logique d'achat commune : carte, aperçu rapide et fiche produit.
export function useAddToCart(product) {
  const { addToCart } = useShopActions();
  const [size, setSizeState] = useState(null);
  const [sizeError, setSizeError] = useState(false);

  return {
    size,
    sizeError,
    setSize(next) {
      setSizeState(next);
      setSizeError(false);
    },
    add() {
      if (product.sizes && !size) {
        setSizeError(true);
        return false;
      }
      return addToCart(product, { size });
    },
  };
}
