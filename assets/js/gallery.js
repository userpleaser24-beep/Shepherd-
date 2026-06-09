/* ================================================================
   LEMBI · h-scroll — pinned horizontal scroll sections
   ----------------------------------------------------------------
   Any section.h-scroll-section gets its height set to:
     vh + (track.scrollWidth - vw)
   and its inner .h-scroll-track translates X with vertical progress.
   Works with multiple instances on the page.
   ================================================================ */

(() => {
  'use strict';

  const sections = Array.from(document.querySelectorAll('.h-scroll-section'))
    .map(section => {
      const pin   = section.querySelector('.h-scroll-pin');
      const track = section.querySelector('.h-scroll-track');
      if (!pin || !track) return null;
      return { section, pin, track, travel: 0 };
    })
    .filter(Boolean);

  if (!sections.length) return;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const measure = () => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    sections.forEach(s => {
      const trackW = s.track.scrollWidth;
      s.travel = Math.max(0, trackW - vw);
      s.section.style.height = (vh + s.travel) + 'px';
    });
    window.LembiScroll?.syncSize?.();
  };

  window.addEventListener('load', measure);
  window.addEventListener('resize', measure);
  if (document.fonts) document.fonts.ready.then(measure);
  measure();

  const update = () => {
    const vh = window.innerHeight;
    sections.forEach(({ section, track, travel }) => {
      const r = section.getBoundingClientRect();
      const end = section.offsetHeight - vh;
      const p = clamp(-r.top / end, 0, 1);
      track.style.transform = `translate3d(${-(p * travel).toFixed(2)}px, 0, 0)`;
    });
  };

  window.addEventListener('lembi:scroll', update);
  update();
})();
