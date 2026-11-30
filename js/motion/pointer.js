/* ==========================================================================
   motion/pointer.js — Respostas discretas ao cursor (só mouse/trackpad)

   1. Magnético [data-magnetic]: o botão se inclina alguns pixels em direção
      ao cursor. Escreve --mx/--my (usados pela propriedade `translate`).
   2. Inclinação [data-tilt]: prévias de projeto giram até ~4° e a captura
      desliza dentro da moldura. Escreve --rx/--ry/--px/--py.
   3. Profundidade [data-depth] no hero: cada camada segue o cursor na
      proporção da sua profundidade, com amortecimento (lerp por quadro).

   O cursor nunca é substituído nem escondido.
   ========================================================================== */

(function (SM) {
  'use strict';

  const { clamp, lerp } = SM.env;

  function magnetic() {
    document.querySelectorAll('[data-magnetic]').forEach((el) => {
      el.addEventListener('pointermove', (event) => {
        const box = el.getBoundingClientRect();
        const x = event.clientX - (box.left + box.width / 2);
        const y = event.clientY - (box.top + box.height / 2);
        el.style.setProperty('--mx', `${clamp(x * 0.22, -8, 8).toFixed(1)}px`);
        el.style.setProperty('--my', `${clamp(y * 0.3, -6, 6).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.style.setProperty('--mx', '0px');
        el.style.setProperty('--my', '0px');
      });
    });
  }

  function tilt() {
    document.querySelectorAll('[data-tilt]').forEach((el) => {
      // Rótulo de ação que acompanha o cursor (decorativo: a mídia já é aria-hidden)
      const label = document.createElement('span');
      label.className = 'work__cursor';
      label.innerHTML = 'Abrir projeto <svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg>';
      el.appendChild(label);

      el.addEventListener('pointerenter', () => el.classList.add('is-hovered'));
      el.addEventListener('pointermove', (event) => {
        const box = el.getBoundingClientRect();
        el.style.setProperty('--cx', `${(event.clientX - box.left).toFixed(0)}px`);
        el.style.setProperty('--cy', `${(event.clientY - box.top).toFixed(0)}px`);
        const x = (event.clientX - box.left) / box.width - 0.5;
        const y = (event.clientY - box.top) / box.height - 0.5;
        el.style.setProperty('--ry', `${(x * 6).toFixed(2)}deg`);
        el.style.setProperty('--rx', `${(y * -4).toFixed(2)}deg`);
        el.style.setProperty('--px', `${(x * 18).toFixed(1)}px`);
        el.style.setProperty('--py', `${(y * 14).toFixed(1)}px`);
      });
      el.addEventListener('pointerleave', () => {
        el.classList.remove('is-hovered');
        ['--rx', '--ry'].forEach((prop) => el.style.setProperty(prop, '0deg'));
        ['--px', '--py'].forEach((prop) => el.style.setProperty(prop, '0px'));
      });
    });
  }

  function depth() {
    const scene = document.querySelector('[data-hero-scene]');
    if (!scene) return;

    const layers = Array.from(scene.querySelectorAll('[data-depth]')).map((el) => ({
      el,
      depth: parseFloat(el.dataset.depth) || 0,
    }));

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let stop = null;

    function frame(dt) {
      const amount = 1 - Math.pow(1 - 0.06, dt); // amortecimento independente da taxa de quadros
      current.x = lerp(current.x, target.x, amount);
      current.y = lerp(current.y, target.y, amount);
      layers.forEach(({ el, depth: d }) => {
        el.style.translate = `${(current.x * d * 34).toFixed(2)}px ${(current.y * d * 24).toFixed(2)}px`;
      });
      if (SM.heroField) SM.heroField.setPointer(current.x, current.y);
      // Para o loop quando já chegou ao alvo
      if (Math.abs(current.x - target.x) < 0.001 && Math.abs(current.y - target.y) < 0.001 && stop) {
        stop();
        stop = null;
      }
    }

    function start() {
      if (!stop) stop = SM.scheduler.add(frame);
    }

    let visible = false;
    SM.scheduler.watch(scene, (isVisible) => { visible = isVisible; });

    window.addEventListener('pointermove', (event) => {
      if (!visible || event.pointerType !== 'mouse') return;
      target.x = event.clientX / window.innerWidth - 0.5;
      target.y = event.clientY / window.innerHeight - 0.5;
      start();
    }, { passive: true });
  }

  SM.pointer = {
    init() {
      if (!SM.env.canPoint) return;
      magnetic();
      tilt();
      if (!SM.env.lowPower) depth();
    },
  };
})((window.SM = window.SM || {}));
