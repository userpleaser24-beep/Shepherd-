/* ================================================================
   LEMBI · smooth-scroll — Lenis-style virtual scroll engine
   ----------------------------------------------------------------
   • Captures native scroll, lerps a fixed wrapper transform.
   • Exposes window.LembiScroll = { y, target, velocity, raf, ... }
   • Emits 'lembi:scroll' on each frame so modules can hook in.
   ================================================================ */

(() => {
  'use strict';

  const wrap   = document.getElementById('smooth-wrap');
  const spacer = document.getElementById('scroll-spacer');
  if (!wrap || !spacer) return;

  // State
  const state = {
    y:        0,    // current (lerped) scroll position
    target:   0,    // native scroll position
    velocity: 0,    // y delta per frame (used by parallax/skew)
    max:      0,    // max scrollable
    lerp:     0.085,// smoothness — lower = smoother + heavier feel
    raf:      0,
  };

  /* ── Size sync ──────────────────────────────────────────────── */
  const syncSize = () => {
    // Set body height to wrapper height so native scrollbar
    // matches the virtual content length.
    state.max = wrap.offsetHeight - window.innerHeight;
    spacer.style.height = wrap.offsetHeight + 'px';
  };

  // ResizeObserver to handle font load, gallery dynamic width, etc.
  if ('ResizeObserver' in window) {
    new ResizeObserver(syncSize).observe(wrap);
  }
  window.addEventListener('resize', syncSize);
  window.addEventListener('load', syncSize);
  // After fonts load, re-measure (text height shifts)
  if (document.fonts) document.fonts.ready.then(syncSize);
  syncSize();

  /* ── Input handlers ─────────────────────────────────────────── */
  // Native scroll feeds target
  const onScroll = () => { state.target = window.scrollY; };
  window.addEventListener('scroll', onScroll, { passive: true });

  // Anchor link interception → smooth target update
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href').slice(1);
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const top = el.getBoundingClientRect().top + state.y;
    window.scrollTo({ top, behavior: 'smooth' });
  });

  /* ── rAF loop ───────────────────────────────────────────────── */
  const lerp = (a, b, t) => a + (b - a) * t;

  const loop = () => {
    const prevY = state.y;
    state.y = lerp(state.y, state.target, state.lerp);

    // Snap when very close to avoid endless subpixel drift
    if (Math.abs(state.target - state.y) < 0.08) state.y = state.target;

    state.velocity = state.y - prevY;
    wrap.style.transform = `translate3d(0, ${-state.y}px, 0)`;

    // Dispatch event for other modules
    window.dispatchEvent(new CustomEvent('lembi:scroll', { detail: state }));

    state.raf = requestAnimationFrame(loop);
  };
  state.raf = requestAnimationFrame(loop);

  /* ── Expose ─────────────────────────────────────────────────── */
  window.LembiScroll = {
    state,
    syncSize,
    scrollTo(top) {
      window.scrollTo({ top, behavior: 'smooth' });
    },
    stop() { cancelAnimationFrame(state.raf); },
    start() { state.raf = requestAnimationFrame(loop); },
  };
})();
