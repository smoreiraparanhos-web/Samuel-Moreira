/* ==========================================================================
   main.js — Ponto de entrada. Só orquestra: cada módulo cuida de si.
   A ordem importa: os títulos são divididos em palavras antes de a
   revelação começar a observá-los.
   ========================================================================== */

(function (SM) {
  'use strict';

  function setYear() {
    document.querySelectorAll('[data-year]').forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
  }

  // Um módulo com erro não derruba os demais
  function run(name, fn) {
    try {
      fn();
    } catch (error) {
      console.error(`[${name}]`, error);
    }
  }

  function start() {
    setYear();
    run('split', () => SM.split.init());
    run('reveal', () => SM.reveal.init());
    run('scroll-scenes', () => SM.scrollScenes.init());
    run('hero-field', () => SM.heroFieldInit());
    run('pointer', () => SM.pointer.init());
    run('loops', () => SM.loops.init());
    run('navigation', () => SM.navigation.init());
    run('tabs', () => SM.tabs.init());
    run('faq', () => SM.faq.init());
    run('demos', () => SM.demos.init());
    run('contact', () => SM.contact.init());
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})((window.SM = window.SM || {}));
