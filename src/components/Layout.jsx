import { useEffect, useRef } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Assistant from './Assistant';
import CartDrawer from './CartDrawer';
import Footer from './Footer';
import Toaster from './Toaster';

export default function Layout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const previousPath = useRef(pathname);

  // Le focus suit la navigation : lecteurs d'écran et clavier repartent du contenu.
  useEffect(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <a className="skip-link" href="#contenu">Aller au contenu</a>
      <Navbar />
      <main id="contenu" ref={main} tabIndex={-1} className="container page">
        <Outlet />
      </main>
      <Footer />
      <Assistant />
      <CartDrawer />
      <Toaster />
      {/* Haut de page à la navigation, position restaurée au retour arrière. */}
      <ScrollRestoration />
    </>
  );
}
