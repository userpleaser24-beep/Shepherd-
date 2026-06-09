/* ================================================================
   LEMBI · guestbook — wishes wall with localStorage persistence
   ----------------------------------------------------------------
   Form → animated card → wall of glassy notes (tilted, color-coded).
   Persisted per browser. Seeded with a few default wishes so it
   looks alive on first visit.
   ================================================================ */

(() => {
  'use strict';

  const form    = document.querySelector('.wish-form');
  const wall    = document.querySelector('.wishes-wall');
  const counter = document.querySelector('.wish-counter .count');
  const nameIn  = form?.querySelector('input[name="name"]');
  const msgIn   = form?.querySelector('textarea[name="message"]');
  if (!form || !wall || !counter) return;

  const KEY = 'lembi-wishes-v1';

  const SEED = [
    { name: 'A friend',         message: "May this year bring you everything your heart's been quietly hoping for. ✨" },
    { name: 'Someone who adores you', message: "Watching you become more *you* every year is the best thing." },
    { name: 'The universe',     message: "Saved a few extra good days, just for you. They're already in motion." },
    { name: 'A little voice',   message: "You're loved. Truly. By more people than you realise." },
  ];

  const PALETTES = ['p1','p2','p3','p4','p5'];

  /* ── Storage ────────────────────────────────────────────────── */
  const load = () => {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) { return null; }
  };
  const save = (arr) => {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
  };

  let wishes = load();
  if (!wishes) { wishes = SEED.slice(); save(wishes); }

  /* ── Render ─────────────────────────────────────────────────── */
  const escape = s => String(s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');

  const render = () => {
    wall.innerHTML = '';
    wishes.forEach((w, i) => addCardEl(w, i, /*animateIn*/ false));
    counter.textContent = wishes.length;
  };

  const addCardEl = (w, i, animateIn) => {
    const el = document.createElement('article');
    el.className = 'wish-card ' + PALETTES[i % PALETTES.length];
    const rot = ((i * 73) % 11) - 5; // pseudo-random but stable
    el.style.setProperty('--rot', rot + 'deg');
    el.innerHTML = `
      <div class="wish-mark">✦</div>
      <p class="wish-text">${escape(w.message)}</p>
      <div class="wish-from">
        <span class="line"></span>
        <span class="who">${escape(w.name || 'anonymous')}</span>
      </div>
    `;
    if (animateIn) {
      el.classList.add('enter');
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));
    } else {
      el.classList.add('in');
    }
    wall.prepend(el);
  };

  render();

  /* ── Submit ─────────────────────────────────────────────────── */
  form.addEventListener('submit', e => {
    e.preventDefault();
    const message = (msgIn.value || '').trim();
    if (!message) {
      msgIn.classList.add('shake');
      setTimeout(() => msgIn.classList.remove('shake'), 500);
      return;
    }
    const name = (nameIn.value || '').trim() || 'anonymous';
    const w = { name, message };
    wishes.unshift(w);
    save(wishes);
    addCardEl(w, 0, /*animateIn*/ true);
    counter.textContent = wishes.length;

    // Reset form with a little success pulse
    form.classList.add('sent');
    setTimeout(() => form.classList.remove('sent'), 1100);
    msgIn.value = '';
    nameIn.value = '';

    // Throw confetti from the submit button
    const btn = form.querySelector('button');
    if (btn && window.LembiConfetti) {
      const r = btn.getBoundingClientRect();
      window.LembiConfetti.burst(r.left + r.width/2, r.top, 50);
    }

    // Smooth scroll wall into view if it's offscreen
    wall.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // Optional: tiny reset (long-press on counter) — useful for the friend.
  let pressTimer;
  counter.parentElement.addEventListener('mousedown', () => {
    pressTimer = setTimeout(() => {
      if (confirm('Reset the wishes wall to defaults?')) {
        wishes = SEED.slice();
        save(wishes);
        render();
      }
    }, 1500);
  });
  counter.parentElement.addEventListener('mouseup',    () => clearTimeout(pressTimer));
  counter.parentElement.addEventListener('mouseleave', () => clearTimeout(pressTimer));
})();
