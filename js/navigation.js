/* ==========================================================================
   navigation.js — Cabeçalho, menu mobile e destaque da seção atual

   Padrão de módulo: cada arquivo é uma função que se executa na hora e
   registra sua API em window.SM. Isso dá o isolamento de escopo dos ES
   Modules, mas funciona também ao abrir o index.html direto do disco
   (navegadores bloqueiam <script type="module"> em file://).
   ========================================================================== */

(function (SM) {
  'use strict';

  const DESKTOP = window.matchMedia('(min-width: 64rem)');

  /* ---- Barra de progresso de leitura ---------------------------------------- */

  function initProgress(header) {
    const bar = header.querySelector('[data-progress]');
    if (!bar) return;

    let ticking = false;

    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      header.style.setProperty('--progress', progress.toFixed(4));
      ticking = false;
    }

    // requestAnimationFrame: no máximo uma atualização por quadro, sem travar a rolagem
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );

    update();
  }

  /* ---- Menu mobile -------------------------------------------------------------
     Acessibilidade: aria-expanded no botão; `inert` no painel fechado (tira os
     links da ordem do Tab e dos leitores de tela); Esc fecha; Tab fica preso
     dentro do menu enquanto ele está aberto.                                    */

  function initMenu(header) {
    const nav = header.querySelector('[data-nav]');
    const toggle = header.querySelector('[data-menu-toggle]');
    if (!nav || !toggle) return;

    const isOpen = () => nav.classList.contains('is-open');

    function sync() {
      if (DESKTOP.matches) {
        nav.classList.remove('is-open');
        nav.removeAttribute('inert');
        toggle.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('menu-open');
      } else {
        nav.toggleAttribute('inert', !isOpen());
      }
    }

    function setOpen(open, { restoreFocus = true } = {}) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
      document.documentElement.classList.toggle('menu-open', open);
      sync();

      if (open) {
        const first = nav.querySelector('a');
        if (first) first.focus({ preventScroll: true });
      } else if (restoreFocus) {
        toggle.focus({ preventScroll: true });
      }
    }

    toggle.addEventListener('click', () => setOpen(!isOpen()));

    // Clicou num link: fecha o painel e deixa o navegador rolar até a seção
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a')) setOpen(false, { restoreFocus: false });
    });

    header.addEventListener('keydown', (event) => {
      if (!isOpen()) return;

      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = [
          header.querySelector('.brand'),
          ...nav.querySelectorAll('a'),
          toggle,
        ].filter(Boolean);
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    DESKTOP.addEventListener('change', sync);
    sync();
  }

  /* ---- Seção atual (scroll spy) ----------------------------------------------- */

  function initScrollSpy(header) {
    const links = Array.from(header.querySelectorAll('.primary-nav__link'));
    if (!links.length || !('IntersectionObserver' in window)) return;

    const byId = new Map(links.map((link) => [link.getAttribute('href').slice(1), link]));
    let current = null;

    function setCurrent(id) {
      if (id === current) return;
      current = id;
      links.forEach((link) => link.removeAttribute('aria-current'));
      const active = byId.get(id);
      if (active) active.setAttribute('aria-current', 'true');
    }

    // Faixa fina no meio da tela: a seção "atual" é a que cruza o centro do viewport
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(entry.target.id);
          else if (current === entry.target.id) setCurrent(null);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    document.querySelectorAll('main > section[id]').forEach((section) => observer.observe(section));
  }

  SM.navigation = {
    init() {
      const header = document.querySelector('[data-header]');
      if (!header) return;
      initProgress(header);
      initMenu(header);
      initScrollSpy(header);
    },
  };
})((window.SM = window.SM || {}));
