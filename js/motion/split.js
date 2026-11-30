/* ==========================================================================
   motion/split.js — Divide títulos [data-split] em palavras animáveis

   <h2 data-split>Uma <em>ideia</em></h2>
   vira
   <h2 aria-label="Uma ideia">
     <span class="w" aria-hidden="true"><span class="w__i">Uma</span></span>
     <em><span class="w" ...><span class="w__i">ideia</span></span></em>
   </h2>

   • Elementos internos (como <em>) são preservados: o destaque continua.
   • .w é a máscara (overflow: clip); .w__i é o que sobe de dentro dela.
   • Leitores de tela leem o aria-label com a frase inteira, não palavra a
     palavra.
   ========================================================================== */

(function (SM) {
  'use strict';

  function wrapWord(word, index) {
    const outer = document.createElement('span');
    const inner = document.createElement('span');
    outer.className = 'w';
    outer.setAttribute('aria-hidden', 'true');
    inner.className = 'w__i';
    inner.style.setProperty('--wi', index);
    inner.textContent = word;
    outer.appendChild(inner);
    return outer;
  }

  function splitNode(node, state) {
    Array.from(node.childNodes).forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const parts = child.textContent.split(/(\s+)/);
        const fragment = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) fragment.appendChild(document.createTextNode(' '));
          else fragment.appendChild(wrapWord(part, state.index++));
        });
        node.replaceChild(fragment, child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        splitNode(child, state);
      }
    });
  }

  function words(el) {
    if (el.dataset.splitDone) return;
    el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
    splitNode(el, { index: 0 });
    el.dataset.splitDone = 'true';
  }

  SM.split = {
    init() {
      document.querySelectorAll('[data-split]').forEach(words);
    },
  };
})((window.SM = window.SM || {}));
