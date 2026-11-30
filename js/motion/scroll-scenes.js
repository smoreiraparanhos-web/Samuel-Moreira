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

  /* 3. Manifesto: cada palavra acende quando a rolagem a alcança.
     O texto é dividido em <span class="mw"> (ocultos para leitores de tela);
     uma cópia contínua em .visually-hidden é o que eles leem. */
  function manifestoScene() {
    const text = document.querySelector('[data-manifesto]');
    if (!text) return;

    // aria-label não vale em <p>: o texto inteiro fica numa cópia só para leitores de tela
    const spoken = document.createElement('span');
    spoken.className = 'visually-hidden';
    spoken.textContent = text.textContent.replace(/\s+/g, ' ').trim();
    const words = [];
    (function wrap(node) {
      Array.from(node.childNodes).forEach((child) => {
        if (child.nodeType === Node.TEXT_NODE) {
          const fragment = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) {
              fragment.appendChild(document.createTextNode(' '));
              return;
            }
            const span = document.createElement('span');
            span.className = 'mw';
            span.setAttribute('aria-hidden', 'true');
            span.textContent = part;
            words.push(span);
            fragment.appendChild(span);
          });
          node.replaceChild(fragment, child);
        } else if (child.nodeType === Node.ELEMENT_NODE) {
          wrap(child);
        }
      });
    })(text);
    text.prepend(spoken);

    if (SM.env.reducedMotion.matches) {
      words.forEach((word) => word.classList.add('is-lit'));
      return;
    }

    let active = false;
    let lit = -1;

    function update() {
      if (!active) return;
      const box = text.getBoundingClientRect();
      const vh = window.innerHeight;
      // Começa quando o topo do texto chega a 85% da tela; termina quando o fim chega a 45%
      const progress = clamp((vh * 0.85 - box.top) / (box.height + vh * 0.4), 0, 1);
      const count = Math.round(progress * words.length);
      if (count === lit) return;
      lit = count;
      words.forEach((word, i) => word.classList.toggle('is-lit', i < count));
    }

    SM.scheduler.watch(text, (visible) => {
      active = visible;
      if (visible) update();
    }, '10% 0px 10% 0px');
    SM.scheduler.onScroll(update);
  }

  /* 4. Progresso genérico [data-scrub]: escreve --sp de 0 (o elemento entra
     por baixo) a 1 (sai por cima). O CSS decide o que fazer com ele: a tela
     dos projetos rola, o número do serviço se preenche. */
  function scrubScene() {
    const items = Array.from(document.querySelectorAll('[data-scrub]'));
    if (!items.length || SM.env.reducedMotion.matches) return;

    const active = new Set();

    function measure(el) {
      const box = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const value = clamp((vh - box.top) / (vh + box.height), 0, 1);
      el.style.setProperty('--sp', value.toFixed(3));
    }

    function update() {
      active.forEach(measure);
    }

    items.forEach((el) => {
      SM.scheduler.watch(el, (visible) => {
        if (visible) {
          active.add(el);
          measure(el);
        } else {
          active.delete(el);
          measure(el); // fixa o estado final (0 ou 1) ao sair
        }
      });
    });

    SM.scheduler.onScroll(update);
    window.addEventListener('resize', update, { passive: true });
  }

  SM.scrollScenes = {
    init() {
      scrubScene();
      heroScene();
      processScene();
      manifestoScene();
    },
  };
})((window.SM = window.SM || {}));
