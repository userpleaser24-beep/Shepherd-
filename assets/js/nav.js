/* ================================================================
   LEMBI · nav — persistent top nav that appears past the hero
   ----------------------------------------------------------------
   The nav lives OUTSIDE the smooth-wrap so it's truly fixed.
   • Fades in once scroll passes 55% of viewport height.
   • The brand 'Lembi' subtly scales as you scroll (parallax feel).
   ================================================================ */

(() => {
  'use strict';

  const nav   = document.querySelector('.top-nav');
  const brand = document.querySelector('.nav-brand');
  if (!nav || !brand) return;

  const update = () => {
    const s = window.LembiScroll?.state;
    if (!s) return;

    const threshold = window.innerHeight * 0.55;
    if (s.y > threshold) nav.classList.add('show');
    else nav.classList.remove('show');

    // Subtle scale: 1.0 at threshold → 0.85 deep in page
    const range = window.innerHeight * 2;
    const t = Math.max(0, Math.min(1, (s.y - threshold) / range));
    const scale = 1 - t * 0.15;
    brand.style.setProperty('--nav-scale', scale.toFixed(3));
  };

  window.addEventListener('lembi:scroll', update);
})();
