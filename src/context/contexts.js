import { createContext, use } from 'react';

// Un contexte par rythme de changement. Les actions ne changent jamais d'identité :
// un composant qui ne fait qu'ajouter au panier ne se re-rend pas quand le panier change.
export const CatalogContext = createContext(null);
export const CartContext = createContext(null);
export const UserContext = createContext(null);
export const ToastContext = createContext(null);
export const ActionsContext = createContext(null);
export const FavoritesContext = createContext(null);
export const CartDrawerContext = createContext(null);

function useRequired(context) {
  const value = use(context);
  if (value === null) throw new Error('Ce hook doit être utilisé dans <ShopProvider>.');
  return value;
}

export const useCatalog = () => useRequired(CatalogContext);
export const useCart = () => useRequired(CartContext);
export const useUser = () => useRequired(UserContext).user;
export const useToasts = () => useRequired(ToastContext);
export const useShopActions = () => useRequired(ActionsContext);
export const useFavorites = () => useRequired(FavoritesContext); // Set des ids de produits
export const useCartDrawerOpen = () => useRequired(CartDrawerContext).open;
