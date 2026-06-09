/* ================================================================
   LEMBI · reveal — scroll-triggered .in class via IntersectionObserver
   ----------------------------------------------------------------
   • Anything with .fade-up/.fade-in/.zoom-in/.slide-l/.slide-r/.stagger
     /.clip-reveal/.mask-wrap gets .in when 18% in view.
   • Scroll progress bar updated on every lembi:scroll tick.
   ================================================================ */

(() => {
  'use strict';

  const targets = document.querySelectorAll(
    '.fade-up,.fade-in,.zoom-in,.slide-l,.slide-r,.stagger,.clip-reveal,.mask-wrap,.reveal-words,.reveal-letters'
  );

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');

        // Word-by-word stagger for .reveal-words and .reveal-letters
        if (e.target.classList.contains('reveal-words')) {
          e.target.querySelectorAll('.word > i').forEach((el, i) => {
            el.style.transitionDelay = (i * 35) + 'ms';
          });
        }
        if (e.target.classList.contains('reveal-letters')) {
          e.target.querySelectorAll('.letter').forEach((el, i) => {
            el.style.transitionDelay = (i * 45) + 'ms';
          });
        }
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

  targets.forEach(t => io.observe(t));

  /* ── Scroll progress bar ────────────────────────────────────── */
  const bar = document.querySelector('.scroll-bar');
  if (bar) {
    window.addEventListener('lembi:scroll', () => {
      const s = window.LembiScroll?.state;
      if (!s || !s.max) return;
      const p = Math.max(0, Math.min(1, s.y / s.max));
      bar.style.width = (p * 100) + '%';
    });
  }
})();
