/* ==========================================================================
   motion/reveal.js — Marca o que entrou na tela

   O JS não anima nada: só adiciona .is-visible (conteúdo) e .is-inview
   (seções, para desenhar a linha de abertura). O CSS em motion.css decide
   como cada variante se move. Acontece uma vez por elemento.

   Escalonamento automático: irmãos com [data-reveal] sem --i definido
   recebem --i = 0, 1, 2… e entram em sequência.
   ========================================================================== */

(function (SM) {
  'use strict';

  function stagger(targets) {
    const groups = new Map();
    targets.forEach((el) => {
      if (el.style.getPropertyValue('--i')) return;
      const parent = el.parentElement;
      const index = groups.get(parent) || 0;
      el.style.setProperty('--i', index);
      groups.set(parent, index + 1);
    });
  }

  SM.reveal = {
    init() {
      const targets = Array.from(document.querySelectorAll('[data-reveal], [data-split]'));
      const sections = Array.from(document.querySelectorAll('.section'));
      const all = targets.concat(sections);

      if (SM.env.reducedMotion.matches || !('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        sections.forEach((el) => el.classList.add('is-inview'));
        return;
      }

      stagger(targets.filter((el) => el.hasAttribute('data-reveal')));

      /* Um elemento com clip-path: inset(100%) tem área visível zero: o
         IntersectionObserver nunca o veria entrar. Por isso a variante "mask"
         é observada pelo elemento pai, que não está recortado. */
      const byObserved = new Map();
      all.forEach((el) => {
        const observed = el.dataset.reveal === 'mask' ? el.parentElement : el;
        if (!byObserved.has(observed)) byObserved.set(observed, []);
        byObserved.get(observed).push(el);
      });

      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            byObserved.get(entry.target).forEach((el) => {
              el.classList.add(el.classList.contains('section') ? 'is-inview' : 'is-visible');
            });
            obs.unobserve(entry.target);
          });
        },
        // Dispara um pouco antes da borda inferior: o movimento termina com o elemento já legível
        { rootMargin: '0px 0px -10% 0px', threshold: 0.01 }
      );

      byObserved.forEach((_, observed) => observer.observe(observed));
    },
  };
})((window.SM = window.SM || {}));
