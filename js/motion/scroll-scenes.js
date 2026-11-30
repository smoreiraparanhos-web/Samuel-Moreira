/* ==========================================================================
   motion/scroll-scenes.js — Cenas ligadas à posição da rolagem

   1. Hero: as placas da vista explodida se afastam conforme o visitante
      desce (--explode de 0 a 1). Revela a "construção" da interface.
   2. Processo: a linha se preenche (--progress) e a etapa que cruza o
      centro da tela fica ativa; o contador fixo acompanha.

   Cada cena só calcula enquanto está visível. Leituras de layout
   (getBoundingClientRect) acontecem dentro do quadro de rolagem, antes de
   qualquer escrita, para não forçar reflow em sequência.
   ========================================================================== */

(function (SM) {
  'use strict';

  const { clamp } = SM.env;

  function heroScene() {
    const hero = document.querySelector('.hero');
    const stack = hero && hero.querySelector('[data-stack]');
    if (!stack || SM.env.reducedMotion.matches) return;

    let active = false;
    let lastValue = -1;

    function update(y) {
      if (!active) return;
      const value = clamp(y / (hero.offsetHeight * 0.75), 0, 1);
      const rounded = Math.round(value * 1000) / 1000;
      if (rounded === lastValue) return;
      lastValue = rounded;
      hero.style.setProperty('--explode', rounded);
    }

    SM.scheduler.watch(hero, (visible) => {
      active = visible;
      if (visible) update(window.scrollY);
    });
    SM.scheduler.onScroll(update);
  }

  function processScene() {
    const list = document.querySelector('[data-process]');
    if (!list) return;

    const steps = Array.from(list.querySelectorAll('.step'));
    const fill = list.querySelector('[data-process-fill]');
    const counter = document.querySelector('.process__counter');
    const counterNum = document.querySelector('[data-process-num]');
    let active = false;
    let current = -1;

    function setCurrent(index) {
      if (index === current) return;
      current = index;
      steps.forEach((step, i) => {
        step.classList.toggle('is-active', i === index);
        step.classList.toggle('is-done', i < index);
      });
      if (counterNum && index >= 0) {
        counterNum.textContent = String(index + 1).padStart(2, '0');
        counter.classList.remove('is-ticking');
        void counter.offsetWidth; // reinicia a animação do número
        counter.classList.add('is-ticking');
      }
    }

    function update() {
      if (!active) return;
      const line = window.innerHeight * 0.55;
      const box = list.getBoundingClientRect();
      const tops = steps.map((step) => step.getBoundingClientRect().top);

      const progress = clamp((line - box.top) / (box.height * 0.92), 0, 1);
      list.style.setProperty('--progress', progress.toFixed(4));

      let index = -1;
      tops.forEach((top, i) => {
        if (top < line) index = i;
      });
      setCurrent(Math.max(index, 0));
    }

    if (!fill) return;
    SM.scheduler.watch(list, (visible) => {
      active = visible;
      if (visible) update();
    }, '20% 0px 20% 0px');
    SM.scheduler.onScroll(update);
    window.addEventListener('resize', update, { passive: true });
  }

  SM.scrollScenes = {
    init() {
      heroScene();
      processScene();
    },
  };
})((window.SM = window.SM || {}));
