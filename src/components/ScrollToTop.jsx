import { useLayoutEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';

export default function ScrollToTop() {
  const { pathname, search, hash, key } = useLocation();
  const previousLocation = useRef(null);
  const filters = new URLSearchParams(search);
  // El paginador del catálogo desplaza la vista hasta sus resultados.
  if (pathname === '/productos') filters.delete('page');
  const query = filters.toString();

  useLayoutEffect(() => {
    const previous = window.history.scrollRestoration;
    window.history.scrollRestoration = 'manual';
    return () => { window.history.scrollRestoration = previous; };
  }, []);

  useLayoutEffect(() => {
    const previous = previousLocation.current;
    previousLocation.current = { pathname, search, query, hash };
    if (pathname === '/productos' && previous?.pathname === pathname &&
        previous.query === query && previous.search !== search && previous.hash === hash) return;

    const content = document.querySelector('.content-wrapper');
    if (document.activeElement?.closest('footer')) content?.focus({ preventScroll: true });
    const anchor = hash && document.getElementById(hash.slice(1));
    if (anchor) {
      anchor.scrollIntoView({ behavior: 'instant' });
      return;
    }
    const options = { top: 0, left: 0, behavior: 'instant' };
    // Con este layout, body también puede desplazarse por separado de window.
    let container = content || document.body;
    while (container) {
      if (container.scrollTop || container.scrollLeft) container.scrollTo(options);
      container = container.parentElement;
    }
    window.scrollTo(options);
  }, [pathname, search, query, hash, key]);

  return null;
}
