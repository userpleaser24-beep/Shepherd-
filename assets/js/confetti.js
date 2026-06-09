/* ================================================================
   LEMBI · confetti — particle engine with rects + circles
   ----------------------------------------------------------------
   Exposes window.LembiConfetti.burst(x, y, count)
   ================================================================ */

(() => {
  'use strict';

  const canvas = document.getElementById('confetti');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, DPR;
  const resize = () => {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.width  = window.innerWidth  * DPR;
    H = canvas.height = window.innerHeight * DPR;
    canvas.style.width  = window.innerWidth  + 'px';
    canvas.style.height = window.innerHeight + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  };
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#ff5d8f', '#f4c95d', '#a06bff', '#5dd6c8', '#fff5e6', '#ff8c42'];
  let pieces = [];

  const burst = (x, y, count = 80) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 9 + 3;
      pieces.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        g: 0.22,
        size: 4 + Math.random() * 7,
        color: colors[(Math.random() * colors.length) | 0],
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.35,
        shape: Math.random() < 0.5 ? 0 : 1,  // 0=rect 1=circle
        life: 240 + Math.random() * 120,
      });
    }
  };

  const draw = () => {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    pieces = pieces.filter(p => p.life > 0 && p.y < window.innerHeight + 80);
    pieces.forEach(p => {
      p.vy += p.g;
      p.vx *= 0.995;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      const a = Math.max(0, Math.min(1, p.life / 120));
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      if (p.shape === 0) {
        ctx.fillRect(-p.size/2, -p.size/4, p.size, p.size*0.5);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size*0.4, 0, Math.PI*2);
        ctx.fill();
      }
      ctx.restore();
    });
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);

  window.LembiConfetti = { burst };
})();
