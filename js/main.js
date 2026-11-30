/* ==========================================================================
   main.js — Ponto de entrada. Só orquestra: cada módulo cuida de si.
   ========================================================================== */

(function (SM) {
  'use strict';

  const DEMO_STATUS = {
    demo: 'Projeto demonstrativo',
    delivered: 'Trabalho realizado',
  };

  // Ano do rodapé sempre atual
  function setYear() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  // Demonstrações: o status e o link publicado vêm de config.js
  function applyDemos() {
    const demos = (SM.config && SM.config.demos) || {};

    document.querySelectorAll('[data-demo]').forEach((card) => {
      const entry = demos[card.dataset.demo];
      if (!entry) return;

      const status = card.querySelector('[data-demo-status]');
      if (status && DEMO_STATUS[entry.status]) status.textContent = DEMO_STATUS[entry.status];

      const link = card.querySelector('[data-demo-link]');
      if (link && typeof entry.url === 'string' && /^https?:\/\//i.test(entry.url.trim())) {
        link.href = entry.url.trim();
        link.hidden = false;
      }
    });
  }

  function start() {
    setYear();
    applyDemos();
    SM.navigation.init();
    SM.interactions.init();
    SM.contact.init();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})((window.SM = window.SM || {}));
