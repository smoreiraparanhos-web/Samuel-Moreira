/* ==========================================================================
   interactions.js — Interações da página
   1. Revelação por rolagem (só onde ela explica algo: a linha do processo)
   2. Palco do hero: alternar entre site, loja e landing page
   3. Demonstração de personalização (serviço 04)
   ========================================================================== */

(function (SM) {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---- 1. Revelação -------------------------------------------------------------
     O CSS esconde [data-reveal] e redesenha [data-draw] apenas quando há JS e o
     usuário não pediu menos movimento. Aqui só marcamos "já entrou na tela".   */

  function initReveal() {
    const targets = document.querySelectorAll('[data-reveal], [data-draw]');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      targets.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target); // acontece uma vez só
        });
      },
      { threshold: 0.3 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  /* ---- 2. Palco do hero ------------------------------------------------------------
     O estado é um único atributo (data-view) no .stage. O CSS decide o que
     aparece em cada valor; o JS só troca o valor e atualiza aria-pressed.
     A troca automática pausa com mouse/foco, fora da tela e após o 1º clique.  */

  function initStage() {
    const stage = document.querySelector('[data-stage]');
    if (!stage) return;

    const tabs = Array.from(stage.querySelectorAll('[data-stage-tab]'));
    const views = tabs.map((tab) => tab.dataset.stageTab);
    const INTERVAL = 6000;

    let timer = null;
    let userTookOver = false;
    let onScreen = false;
    let paused = false;

    function show(view) {
      stage.dataset.view = view;
      tabs.forEach((tab) => tab.setAttribute('aria-pressed', String(tab.dataset.stageTab === view)));
    }

    function next() {
      const index = views.indexOf(stage.dataset.view);
      show(views[(index + 1) % views.length]);
    }

    function sync() {
      const shouldRun = onScreen && !paused && !userTookOver && !reduceMotion.matches;
      if (shouldRun && !timer) timer = window.setInterval(next, INTERVAL);
      if (!shouldRun && timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    tabs.forEach((tab) =>
      tab.addEventListener('click', () => {
        userTookOver = true;
        show(tab.dataset.stageTab);
        sync();
      })
    );

    stage.addEventListener('mouseenter', () => { paused = true; sync(); });
    stage.addEventListener('mouseleave', () => { paused = false; sync(); });
    stage.addEventListener('focusin', () => { paused = true; sync(); });
    stage.addEventListener('focusout', () => { paused = false; sync(); });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => {
        onScreen = entries[0].isIntersecting;
        sync();
      }).observe(stage);
    }
  }

  /* ---- 3. Personalização ---------------------------------------------------------------
     Cada grupo de opções grava um data-* no contêiner; o CSS troca as variáveis
     (cor, raio, fonte). Nada de estilo inline: o JS só descreve o estado.      */

  function initCustomDemo() {
    const attrByInput = { 'vc-color': 'color', 'vc-shape': 'shape', 'vc-font': 'font' };

    document.querySelectorAll('[data-custom]').forEach((root) => {
      root.addEventListener('change', (event) => {
        const attr = attrByInput[event.target.name];
        if (attr) root.dataset[attr] = event.target.value;
      });
    });
  }

  SM.interactions = {
    init() {
      initReveal();
      initStage();
      initCustomDemo();
    },
  };
})((window.SM = window.SM || {}));
