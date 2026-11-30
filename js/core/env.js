/* ==========================================================================
   core/env.js — O que o aparelho e o visitante permitem

   Padrão de módulo: cada arquivo é uma função que se executa na hora e
   registra sua API em window.SM. Dá o isolamento de escopo dos ES Modules,
   mas funciona também ao abrir o index.html direto do disco (navegadores
   bloqueiam <script type="module"> em file://).
   ========================================================================== */

(function (SM) {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* Aparelho limitado: economia de dados ligada, pouca memória ou poucos
     núcleos. Nesses casos a composição fica, o movimento contínuo sai. */
  const connection = navigator.connection || {};
  const lowPower =
    connection.saveData === true ||
    (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 2) ||
    (typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency <= 2);

  if (lowPower) document.documentElement.classList.add('is-lowpower');

  SM.env = {
    reducedMotion,
    finePointer,
    lowPower,

    /* Movimento autônomo (derivas, partículas) só quando o visitante não pediu
       menos movimento e o aparelho aguenta. */
    get canAnimate() {
      return !reducedMotion.matches && !lowPower;
    },

    /* Respostas ao ponteiro: só com mouse/trackpad. */
    get canPoint() {
      return finePointer.matches && !reducedMotion.matches;
    },

    clamp: (value, min, max) => Math.min(Math.max(value, min), max),
    lerp: (from, to, amount) => from + (to - from) * amount,
  };
})((window.SM = window.SM || {}));
