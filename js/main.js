/* ==========================================================================
   main.js — Ponto de entrada. Só orquestra: cada módulo cuida de si.

   Três momentos, para não travar o primeiro carregamento:
   1. Imediato: o que o visitante pode usar no primeiro segundo (menu,
      botões de contato, formulário).
   2. Ocioso: o que vive abaixo da dobra ou é animação (revelações, cenas
      de rolagem, abas, FAQ, demonstrações). Roda quando o navegador está
      livre, ou em no máximo 1,2 s. Sem JS essas partes já funcionam no modo
      estático, então ninguém espera por elas.
   3. Depois do load: o campo de pontos do hero, puramente decorativo.

   A ordem dentro do bloco ocioso importa: os títulos são divididos em
   palavras antes de a revelação começar a observá-los.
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

  const idle = (fn, timeout) =>
    'requestIdleCallback' in window ? window.requestIdleCallback(fn, { timeout }) : window.setTimeout(fn, 1);

  function critical() {
    setYear();
    run('navigation', () => SM.navigation.init());
    run('contact', () => SM.contact.init());
  }

  function deferred() {
    run('split', () => SM.split.init());
    run('reveal', () => SM.reveal.init());
    run('scroll-scenes', () => SM.scrollScenes.init());
    run('loops', () => SM.loops.init());
    run('pointer', () => SM.pointer.init());
    run('tabs', () => SM.tabs.init());
    run('faq', () => SM.faq.init());
    run('demos', () => SM.demos.init());
  }

  function decorative() {
    idle(() => run('hero-field', () => SM.heroFieldInit()), 2000);
  }

  function start() {
    critical();
    idle(deferred, 1200);
    if (document.readyState === 'complete') decorative();
    else window.addEventListener('load', decorative, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})((window.SM = window.SM || {}));
