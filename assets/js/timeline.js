/* ================================================================
   LEMBI · timeline — scroll-progress-driven spine fill + row lights
   ----------------------------------------------------------------
   • As section enters viewport, the central spine fills downward.
   • Each tl-row gets .lit when its dot crosses 60% of viewport.
   ================================================================ */

(() => {
  'use strict';

  const wrap  = document.querySelector('.timeline-wrap');
  const fill  = document.querySelector('.timeline-spine-fill');
  const rows  = document.querySelectorAll('.tl-row');
  if (!wrap || !fill || !rows.length) return;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  const update = () => {
    const r = wrap.getBoundingClientRect();
    const vh = window.innerHeight;

    // Spine fill: 0% when wrap top hits viewport bottom,
    //             100% when wrap bottom hits viewport center
    const start = vh * 0.85;       // top of wrap at this viewport y
    const end   = vh * 0.35;       // bottom at this
    const startY = r.top;
    const endY   = r.bottom;

    // Progress = how far we've scrolled through the section
    const range = (r.height + (start - end));
    const traveled = (start - r.top);
    const p = clamp(traveled / range, 0, 1);
    fill.style.height = (p * 100) + '%';

    // Light rows whose dots are above 65% of viewport
    rows.forEach(row => {
      const dot = row.querySelector('.tl-dot') || row;
      const dr = dot.getBoundingClientRect();
      if (dr.top < vh * 0.7) row.classList.add('lit');
      else row.classList.remove('lit');
    });
  };

  window.addEventListener('lembi:scroll', update);
  window.addEventListener('resize', update);
  update();
})();
