/* ================================================================
   LEMBI · split-text — wrap [data-split="words|letters"] for reveal
   ----------------------------------------------------------------
   Words structure (overflow-clip slide):
     <span class="word"><i>Hello</i></span>
   Letters (used on hero name reveal):
     <span class="letter">H</span><span class="letter">i</span>
   ================================================================ */

(() => {
  'use strict';

  const wrapWords = el => {
    const html = el.innerHTML;
    // Tokenize: split on whitespace but preserve inline tags
    const tmp = document.createElement('div');
    tmp.innerHTML = html;

    const process = (node) => {
      const out = document.createDocumentFragment();
      node.childNodes.forEach(child => {
        if (child.nodeType === 3) {
          // Text → split into words + spaces
          const parts = child.textContent.split(/(\s+)/);
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) {
              out.appendChild(document.createTextNode(p));
            } else {
              const w = document.createElement('span');
              w.className = 'word';
              const inner = document.createElement('i');
              inner.textContent = p;
              w.appendChild(inner);
              out.appendChild(w);
            }
          });
        } else if (child.nodeType === 1) {
          // Element → recurse, preserve tag
          const clone = child.cloneNode(false);
          const inner = process(child);
          clone.appendChild(inner);
          out.appendChild(clone);
        }
      });
      return out;
    };

    const frag = process(tmp);
    el.innerHTML = '';
    el.appendChild(frag);
  };

  const wrapLetters = el => {
    const text = el.textContent;
    el.innerHTML = '';
    text.split('').forEach(ch => {
      const span = document.createElement('span');
      span.className = 'letter';
      span.textContent = ch === ' ' ? ' ' : ch;
      el.appendChild(span);
    });
  };

  document.querySelectorAll('[data-split="words"]').forEach(wrapWords);
  document.querySelectorAll('[data-split="letters"]').forEach(wrapLetters);

  // Spotlight follow on trait cards
  document.querySelectorAll('.trait').forEach(t => {
    t.addEventListener('mousemove', e => {
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      t.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%');
    });
  });
})();
