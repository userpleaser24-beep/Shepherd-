/* ================================================================
   LEMBI · loader — counts 0 → 100, sweeps overlay, triggers hero
   ----------------------------------------------------------------
   Dispatches 'lembi:loaded' when finished.
   ================================================================ */

(() => {
  'use strict';

  const loader = document.getElementById('loader');
  const num    = document.getElementById('loader-num');
  const fill   = document.getElementById('loader-fill');
  if (!loader || !num || !fill) return;

  let p = 0;
  const tick = () => {
    p += Math.random() * 7 + 2;
    if (p >= 100) p = 100;
    num.textContent = Math.floor(p);
    fill.style.width = p + '%';
    if (p < 100) setTimeout(tick, 55);
    else setTimeout(finish, 420);
  };

  const finish = () => {
    loader.classList.add('hide');
    document.body.classList.add('loaded');

    // Hero letter cascade
    document.querySelectorAll('.hero-name .ch').forEach((el, i) => {
      el.style.transitionDelay = (i * 95 + 250) + 'ms';
      el.classList.add('in');
    });

    // Initial confetti burst
    setTimeout(() => {
      window.LembiConfetti?.burst(
        window.innerWidth / 2,
        window.innerHeight * 0.35,
        200
      );
    }, 700);

    // Re-measure once loader is gone (layout may shift)
    setTimeout(() => window.LembiScroll?.syncSize?.(), 1000);

    window.dispatchEvent(new Event('lembi:loaded'));
  };

  // Wait for window load AND fonts before counting
  const start = () => setTimeout(tick, 200);
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
