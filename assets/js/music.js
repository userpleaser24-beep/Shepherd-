/* ================================================================
   LEMBI · music — procedural ambient piano via Web Audio
   ----------------------------------------------------------------
   No external mp3, no CORS. We synthesise soft pentatonic notes
   with a triangle + sine pair, ADSR envelope, and a delay-based
   reverb tail. Notes are scheduled randomly so the soundscape
   never loops audibly.
   ================================================================ */

(() => {
  'use strict';

  const btn = document.querySelector('.music-toggle');
  if (!btn) return;

  // C minor pentatonic across two octaves — gentle, never harsh.
  const SCALE = [261.63, 311.13, 349.23, 392.00, 466.16,
                 523.25, 622.25, 698.46, 783.99, 932.33];

  let ctx, master, wet, dry;
  let playing = false;
  let nextTimer = 0;

  const ensure = () => {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return; // unsupported
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0;

    // Lowpass + soft compressor for warmth
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2400;
    lp.Q.value = 0.7;

    // Reverb-ish: delay with feedback + filter
    const delay = ctx.createDelay(2);
    delay.delayTime.value = 0.42;
    const fb = ctx.createGain();
    fb.gain.value = 0.42;
    const dlp = ctx.createBiquadFilter();
    dlp.type = 'lowpass';
    dlp.frequency.value = 1600;

    wet = ctx.createGain(); wet.gain.value = 0.55;
    dry = ctx.createGain(); dry.gain.value = 0.7;

    master.connect(lp);
    lp.connect(dry).connect(ctx.destination);
    lp.connect(delay);
    delay.connect(dlp).connect(fb).connect(delay);
    delay.connect(wet).connect(ctx.destination);
  };

  // Play a single piano-like note at time `t`
  const note = (freq, t, dur = 3, vel = 0.18) => {
    const o1 = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const g  = ctx.createGain();

    o1.type = 'triangle';            o1.frequency.value = freq;
    o2.type = 'sine';                o2.frequency.value = freq * 2;
    o2.detune.value = 6;

    // ADSR: snappy attack, long exponential release
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.015);
    g.gain.exponentialRampToValueAtTime(vel * 0.4, t + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

    o1.connect(g); o2.connect(g);
    g.connect(master);

    o1.start(t); o2.start(t);
    o1.stop(t + dur); o2.stop(t + dur);
  };

  const scheduleNext = () => {
    if (!playing) return;
    const t = ctx.currentTime + 0.05;
    // Sometimes play a single note, sometimes a chord (2-3 notes)
    const n = Math.random() < 0.55 ? 1 : (Math.random() < 0.7 ? 2 : 3);
    for (let i = 0; i < n; i++) {
      const f = SCALE[(Math.random() * SCALE.length) | 0];
      const offset = i * (0.18 + Math.random() * 0.12);
      const dur = 2.2 + Math.random() * 2.8;
      const vel = 0.10 + Math.random() * 0.10;
      note(f, t + offset, dur, vel);
    }
    const wait = 1400 + Math.random() * 2600;
    nextTimer = setTimeout(scheduleNext, wait);
  };

  const start = () => {
    ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();
    playing = true;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 1.4);
    scheduleNext();
    btn.classList.add('playing');
    btn.setAttribute('aria-pressed', 'true');
    try { localStorage.setItem('lembi-music', '1'); } catch (e) {}
  };

  const stop = () => {
    playing = false;
    clearTimeout(nextTimer);
    if (!ctx) return;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    btn.classList.remove('playing');
    btn.setAttribute('aria-pressed', 'false');
    try { localStorage.setItem('lembi-music', '0'); } catch (e) {}
  };

  btn.addEventListener('click', () => {
    if (playing) stop(); else start();
  });

  // Respect prior preference if user already toggled it on.
  // (We don't auto-start by default — user must opt in to avoid
  // autoplay blocks and surprise audio.)
  try {
    if (localStorage.getItem('lembi-music') === '1') {
      btn.classList.add('hint');
      setTimeout(() => btn.classList.remove('hint'), 4000);
    }
  } catch (e) {}
})();
