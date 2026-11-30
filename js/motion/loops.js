/* ==========================================================================
   motion/loops.js — Animações contínuas que só rodam quando vistas

   [data-loop]  recebe .is-paused fora da tela: animações CSS infinitas
                (derivas, órbitas, a tela da landing page) congelam e
                deixam de ocupar a GPU.
   Faixa de segmentos: duplica os itens para um laço sem emenda. As cópias
   são aria-hidden: o leitor de tela lê a lista uma vez só.
   ========================================================================== */

(function (SM) {
  'use strict';

  function pauseOffscreen() {
    document.querySelectorAll('[data-loop]').forEach((el) => {
      SM.scheduler.watch(el, (visible) => el.classList.toggle('is-paused', !visible));
    });
  }

  function ticker() {
    const track = document.querySelector('[data-ticker]');
    if (!track || !SM.env.canAnimate) return;

    Array.from(track.children).forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    });
    track.classList.add('is-looping');
  }

  SM.loops = {
    init() {
      pauseOffscreen();
      ticker();
    },
  };
})((window.SM = window.SM || {}));
