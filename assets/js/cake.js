/* ================================================================
   LEMBI · cake — candle blow-out + sprinkles + finale burst
   ================================================================ */

(() => {
  'use strict';

  // Sprinkles
  const sprinkleColors = ['#fff', '#5dd6c8', '#a06bff', '#f4c95d'];
  const sprinkle = (tier, n) => {
    if (!tier) return;
    for (let i = 0; i < n; i++) {
      const sp = document.createElement('div');
      sp.className = 'sprinkle';
      sp.style.background = sprinkleColors[i % sprinkleColors.length];
      sp.style.left = (5 + Math.random() * 90) + '%';
      sp.style.top  = (15 + Math.random() * 70) + '%';
      sp.style.transform = `rotate(${Math.random() * 360}deg)`;
      tier.appendChild(sp);
    }
  };
  sprinkle(document.querySelector('.tier-1'), 24);
  sprinkle(document.querySelector('.tier-2'), 16);

  // Candles
  const candles = document.querySelectorAll('.candle');
  const cta     = document.querySelector('.cake-cta');
  const wish    = document.querySelector('.wish-msg');
  let blown = 0;

  candles.forEach(c => {
    c.addEventListener('click', e => {
      e.stopPropagation();
      if (c.classList.contains('out')) return;
      c.classList.add('out');
      blown++;
      const r = c.getBoundingClientRect();
      window.LembiConfetti?.burst(r.left + r.width/2, r.top, 40);

      if (blown === candles.length) {
        if (cta) {
          cta.style.transition = 'opacity .5s';
          cta.style.opacity = '0';
        }
        setTimeout(() => wish?.classList.add('show'), 380);
        // Grand finale
        for (let i = 0; i < 8; i++) {
          setTimeout(() => {
            window.LembiConfetti?.burst(
              Math.random() * window.innerWidth,
              window.innerHeight * 0.25 + Math.random() * window.innerHeight * 0.5,
              140
            );
          }, i * 180);
        }
      }
    });
  });
})();
