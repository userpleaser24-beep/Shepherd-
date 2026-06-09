/* ================================================================
   LEMBI · parallax — scroll-tied transforms + velocity skew
   ----------------------------------------------------------------
   • data-parallax="0.3"   → translateY by -progressFromCenter * 200 * speed
   • data-scale-on-scroll  → scales 0.9 → 1 across viewport entry
   • data-rotate-on-scroll → rotates -8° → 0° across entry
   • data-skew-speed="0.04"→ skewY proportional to scroll velocity
   • data-mouse-depth="40" → mouse parallax in hero (separate module entry)
   ================================================================ */

(() => {
  'use strict';

  const $$ = q => Array.from(document.querySelectorAll(q));

  const parallaxItems = $$('[data-parallax]').map(el => ({
    el, speed: parseFloat(el.dataset.parallax) || 0,
  }));
  const scaleItems = $$('[data-scale-on-scroll]').map(el => ({ el }));
  const rotateItems = $$('[data-rotate-on-scroll]').map(el => ({
    el, max: parseFloat(el.dataset.rotateOnScroll) || 8,
  }));
  const skewItems = $$('[data-skew-speed]').map(el => ({
    el, speed: parseFloat(el.dataset.skewSpeed) || 0.04,
  }));

  // Mouse-depth orbs in hero
  const depthItems = $$('[data-mouse-depth]').map(el => ({
    el, depth: parseFloat(el.dataset.mouseDepth) || 30, x: 0, y: 0,
  }));
  let mx = 0, my = 0, mxL = 0, myL = 0;
  window.addEventListener('mousemove', e => {
    mx = (e.clientX / window.innerWidth - 0.5);
    my = (e.clientY / window.innerHeight - 0.5);
  });

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const update = () => {
    const vh = window.innerHeight;

    // Parallax translate based on element position in viewport
    parallaxItems.forEach(({ el, speed }) => {
      const r = el.getBoundingClientRect();
      // Distance of element center from viewport center, normalized
      const center = r.top + r.height / 2 - vh / 2;
      const offset = -center * speed;
      el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
    });

    // Scale 0.9 → 1 as element travels through viewport
    scaleItems.forEach(({ el }) => {
      const r = el.getBoundingClientRect();
      // progress: 0 just before entering, 1 when centered
      const p = clamp(1 - Math.abs((r.top + r.height/2 - vh/2) / vh), 0, 1);
      const s = 0.9 + p * 0.1;
      el.style.transform = `scale(${s.toFixed(3)})`;
    });

    // Rotate based on viewport position
    rotateItems.forEach(({ el, max }) => {
      const r = el.getBoundingClientRect();
      const p = clamp((r.top + r.height/2 - vh/2) / vh, -1, 1);
      const rot = p * max;
      // Preserve any existing transform-origin; allow stacking via CSS var
      el.style.setProperty('--scroll-rot', `${rot.toFixed(2)}deg`);
      el.style.transform = `rotate(${rot.toFixed(2)}deg)`;
    });

    // Velocity-driven skew
    const v = (window.LembiScroll?.state.velocity) || 0;
    skewItems.forEach(({ el, speed }) => {
      const sk = clamp(v * speed, -8, 8);
      el.style.transform = `skewY(${sk.toFixed(2)}deg)`;
    });

    // Mouse parallax (lerped) on depth items
    mxL += (mx - mxL) * 0.08;
    myL += (my - myL) * 0.08;
    depthItems.forEach(({ el, depth }) => {
      const tx = mxL * depth;
      const ty = myL * depth;
      el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
    });
  };

  window.addEventListener('lembi:scroll', update);
  // Also tick on mouse move (depth follows even when not scrolling)
  const mouseLoop = () => { update(); requestAnimationFrame(mouseLoop); };
  requestAnimationFrame(mouseLoop);
})();
