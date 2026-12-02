import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Layout from './components/Layout';
import { PageSkeleton } from './components/Skeleton';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import RouteError from './pages/RouteError';

// Chaque page hors accueil est un chunk séparé, chargé à la navigation.
const page = (load) => async () => ({ Component: (await load()).default });

const router = createBrowserRouter([
  {
    element: <Layout />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageSkeleton />,
    children: [
      { index: true, element: <Home /> },
      { path: 'categorie/:slug', element: <Home /> },
      { path: 'produit/:handle', lazy: page(() => import('./pages/ProductDetail')) },
      { path: 'panier', lazy: page(() => import('./pages/Cart')) },
      { path: 'commande', lazy: page(() => import('./pages/Checkout')) },
      { path: 'infos/:slug', lazy: page(() => import('./pages/Info')) },
      { path: 'commandes', lazy: page(() => import('./pages/Orders')) },
      { path: 'favoris', lazy: page(() => import('./pages/Favorites')) },
      { path: 'admin', lazy: page(() => import('./pages/Admin')) },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
