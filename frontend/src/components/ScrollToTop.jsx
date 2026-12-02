import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';

const toTop = () => {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto'; // make the jump instant, never animated
  window.scrollTo(0, 0);
  document.body.scrollTop = 0;
  root.scrollTop = 0;
  root.style.scrollBehavior = prev;
};

// Always show the top of the page when the route changes.
export default function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useLayoutEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) { el.scrollIntoView(); return undefined; }
    }
    toTop();
    // Re-apply after the new page paints / async content loads, in case layout shifted the scroll.
    const r1 = requestAnimationFrame(toTop);
    const t = setTimeout(toTop, 80);
    return () => { cancelAnimationFrame(r1); clearTimeout(t); };
  }, [pathname, search, hash]);

  return null;
}
