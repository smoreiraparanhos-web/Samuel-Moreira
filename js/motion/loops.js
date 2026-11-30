/* ==========================================================================
   motion/loops.js — Animações contínuas que só rodam quando vistas

   [data-loop]  recebe .is-paused fora da tela: animações CSS infinitas
                (derivas, órbitas, a tela da landing page) congelam e
                deixam de ocupar a GPU.
   Faixa de segmentos: duplica os itens para um laço sem emenda (as cópias
   são aria-hidden) e reage à velocidade e à direção da rolagem.
   ========================================================================== */

(function (SM) {
  'use strict';

  function pauseOffscreen() {
    document.querySelectorAll('[data-loop]').forEach((el) => {
      SM.scheduler.watch(el, (visible) => el.classList.toggle('is-paused', !visible));
    });
  }

  /* Faixa com "física": anda devagar sozinha, ganha impulso proporcional à
     velocidade da rolagem e segue a direção dela (rolar para cima inverte).
     O impulso decai suavemente, como algo com inércia. */
  function ticker() {
    const track = document.querySelector('[data-ticker]');
    if (!track || !SM.env.canAnimate) return;

    Array.from(track.children).forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    track.classList.add('is-looping');

    const BASE = 0.55;      // px por quadro, parado
    const IMPULSE = 0.35;   // quanto da velocidade de rolagem vira velocidade da faixa
    let half = track.scrollWidth / 2;
    let x = 0;
    let direction = 1;
    let boost = 0;
    let hovered = false;
    let lastY = window.scrollY;
    let stop = null;

    function frame(dt) {
      boost *= Math.pow(0.92, dt);
      if (!hovered) x -= (BASE + boost) * direction * dt;
      if (x <= -half) x += half;
      else if (x > 0) x -= half;
      track.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }

    SM.scheduler.onScroll((y) => {
      const delta = y - lastY;
      lastY = y;
      if (!delta) return;
      direction = delta > 0 ? 1 : -1;
      boost = Math.min(boost + Math.abs(delta) * IMPULSE, 18);
    });

    track.parentElement.addEventListener('pointerenter', () => { hovered = true; });
    track.parentElement.addEventListener('pointerleave', () => { hovered = false; });
    window.addEventListener('resize', () => { half = track.scrollWidth / 2; }, { passive: true });

    SM.scheduler.watch(track, (visible) => {
      if (visible && !stop) stop = SM.scheduler.add(frame);
      if (!visible && stop) {
        stop();
        stop = null;
      }
    });
  }

  SM.loops = {
    init() {
      pauseOffscreen();
      ticker();
    },
  };
})((window.SM = window.SM || {}));
