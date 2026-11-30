/* ==========================================================================
   ui/navigation.js — Cabeçalho, menu e seção atual

   1. Estados do cabeçalho
      .is-scrolled  fora do topo: ganha fundo
      .is-hidden    rolando para baixo: recolhe; volta ao subir
      Nunca recolhe com o menu aberto ou com o foco dentro dele.
   2. Barra de progresso de leitura (--progress)
   3. Menu mobile acessível: aria-expanded, `inert` no painel fechado (tira
      os links da ordem do Tab), foco preso enquanto aberto, Esc fecha.
   4. Seção atual: aria-current no link correspondente. Seções secundárias
      apontam para o item do menu ao qual pertencem via data-spy.
   ========================================================================== */

(function (SM) {
  'use strict';

  const DESKTOP = window.matchMedia('(min-width: 64rem)');

  function initHeaderState(header) {
    const progress = header.querySelector('[data-progress]');
    let lastY = window.scrollY;

    function update(y) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (progress) header.style.setProperty('--progress', max > 0 ? Math.min(y / max, 1).toFixed(4) : 0);

      header.classList.toggle('is-scrolled', y > 24);

      const menuOpen = document.documentElement.classList.contains('menu-open');
      const focusInside = header.contains(document.activeElement) && document.activeElement !== document.body;
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;

      if (menuOpen || focusInside || y < 400) header.classList.remove('is-hidden');
      else if (goingDown) header.classList.add('is-hidden');
      else if (goingUp) header.classList.remove('is-hidden');

      if (goingDown || goingUp) lastY = y;
    }

    // Foco por teclado no cabeçalho (ex.: Shift+Tab) sempre o traz de volta
    header.addEventListener('focusin', () => header.classList.remove('is-hidden'));

    SM.scheduler.onScroll(update);
    update(window.scrollY);
  }

  function initMenu(header) {
    const nav = header.querySelector('[data-nav]');
    const toggle = header.querySelector('[data-menu-toggle]');
    const label = header.querySelector('[data-menu-label]');
    if (!nav || !toggle) return;

    const isOpen = () => nav.classList.contains('is-open');

    function sync() {
      if (DESKTOP.matches) {
        nav.classList.remove('is-open');
        nav.removeAttribute('inert');
        toggle.setAttribute('aria-expanded', 'false');
        document.documentElement.classList.remove('menu-open');
        if (label) label.textContent = 'Menu';
      } else {
        nav.toggleAttribute('inert', !isOpen());
      }
    }

    function setOpen(open, { restoreFocus = true } = {}) {
      nav.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      if (label) label.textContent = open ? 'Fechar' : 'Menu';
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

    // Link escolhido: fecha o painel e deixa o navegador rolar até a seção
    nav.addEventListener('click', (event) => {
      if (event.target.closest('a') && isOpen()) setOpen(false, { restoreFocus: false });
    });

    header.addEventListener('keydown', (event) => {
      if (!isOpen()) return;

      if (event.key === 'Escape') {
        setOpen(false);
        return;
      }

      if (event.key === 'Tab') {
        const focusable = [header.querySelector('.brand'), ...nav.querySelectorAll('a'), toggle].filter(Boolean);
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

    // Faixa estreita no meio da tela: a seção "atual" é a que cruza o centro
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setCurrent(entry.target.dataset.spy);
        });
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );

    document.querySelectorAll('main [data-spy]').forEach((section) => observer.observe(section));
  }

  SM.navigation = {
    init() {
      const header = document.querySelector('[data-header]');
      if (!header) return;
      initHeaderState(header);
      initMenu(header);
      initScrollSpy(header);
    },
  };
})((window.SM = window.SM || {}));
