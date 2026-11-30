/* ==========================================================================
   ui/faq.js — Animação de abrir e fechar das perguntas

   <details> já abre e fecha sozinho (teclado incluso). Aqui só interceptamos
   o clique para animar a altura com a Web Animations API:
   • abrir: marca [open], mede a altura real e anima de 0 até ela;
   • fechar: anima até 0 e só então remove [open].
   Cliques rápidos cancelam a animação anterior. Com movimento reduzido, o
   comportamento nativo fica intacto.
   ========================================================================== */

(function (SM) {
  'use strict';

  const DURATION = 420;
  const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function setup(details) {
    const summary = details.querySelector('summary');
    const content = details.querySelector('.qa__a');
    if (!summary || !content || !content.animate) return;

    let animation = null;

    function run(from, to, onFinish) {
      if (animation) animation.cancel();
      animation = content.animate({ height: [`${from}px`, `${to}px`] }, { duration: DURATION, easing: EASING });
      animation.onfinish = () => {
        animation = null;
        if (onFinish) onFinish();
      };
    }

    summary.addEventListener('click', (event) => {
      if (SM.env.reducedMotion.matches) return;
      event.preventDefault();

      if (details.open) {
        run(content.offsetHeight, 0, () => { details.open = false; });
      } else {
        details.open = true;
        run(0, content.offsetHeight);
      }
    });
  }

  SM.faq = {
    init() {
      document.querySelectorAll('[data-faq] details').forEach(setup);
    },
  };
})((window.SM = window.SM || {}));
