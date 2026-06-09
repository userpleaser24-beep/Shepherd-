/* ================================================================
   LEMBI · cursor — dual-cursor with magnetic hover and click pulse
   ================================================================ */

(() => {
  'use strict';
  if (window.matchMedia('(max-width:680px)').matches) return;

  const dot  = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return;

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let dx = mx, dy = my;
  let rx = mx, ry = my;

  window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

  const loop = () => {
    // Dot follows almost instantly
    dx += (mx - dx) * 0.6;
    dy += (my - dy) * 0.6;
    // Ring lags
    rx += (mx - rx) * 0.18;
    ry += (my - ry) * 0.18;

    dot.style.transform  = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
    ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  // Hover target detection (delegated)
  const hoverSel = 'a, button, .trait, .candle, .polaroid, .hero-gif, .cake';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(hoverSel)) ring.classList.add('hover');
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(hoverSel)) ring.classList.remove('hover');
  });

  // Click pulse
  document.addEventListener('mousedown', () => ring.classList.add('click'));
  document.addEventListener('mouseup',   () => ring.classList.remove('click'));
})();
