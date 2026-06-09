/* ================================================================
   LEMBI · main — ambient scatter (sparkles, petals)
   ================================================================ */

(() => {
  'use strict';

  /* ── Sparkles ──────────────────────────────────────────────── */
  const COUNT_SPARKLE = 32;
  for (let i = 0; i < COUNT_SPARKLE; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    s.style.left = Math.random() * 100 + 'vw';
    s.style.top  = Math.random() * 100 + 'vh';
    s.style.animationDelay    = Math.random() * 4 + 's';
    s.style.animationDuration = (2 + Math.random() * 4) + 's';
    document.body.appendChild(s);
  }

  /* ── Falling petals (hero) ─────────────────────────────────── */
  const heroEl = document.querySelector('.hero');
  if (!heroEl) return;

  const colors = ['#ff5d8f', '#f4c95d', '#ffb3c8', '#fff5e6', '#a06bff'];
  const petalSVG = c => `
    <svg width="20" height="20" viewBox="0 0 20 20">
      <path d="M10 1 C 14 5, 17 9, 10 19 C 3 9, 6 5, 10 1 Z" fill="${c}" opacity=".9"/>
    </svg>`;

  for (let i = 0; i < 16; i++) {
    const p = document.createElement('div');
    p.className = 'petal';
    p.innerHTML = petalSVG(colors[i % colors.length]);
    p.style.left = (Math.random() * 100) + '%';
    p.style.setProperty('--dx', ((Math.random() - 0.5) * 240) + 'px');
    p.style.animationDuration = (12 + Math.random() * 10) + 's';
    p.style.animationDelay    = (-Math.random() * 20) + 's';
    heroEl.appendChild(p);
  }
})();
