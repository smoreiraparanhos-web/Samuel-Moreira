/* ==========================================================================
   ui/tabs.js — Abas acessíveis (padrão WAI-ARIA)

   Usado nas Soluções e nas camadas de Tecnologia. A estrutura (role="tab",
   aria-controls, aria-selected) já vem no HTML; aqui entra só o
   comportamento:
   • clique ou setas ativam a aba (← → ↑ ↓, Home, End);
   • só a aba ativa fica na ordem do Tab (tabindex 0); as outras, -1;
   • o painel que entra recebe .is-entering para a animação do CSS.
   Sem JavaScript, o painel padrão já aparece e os demais ficam ocultos.
   ========================================================================== */

(function (SM) {
  'use strict';

  function setup(root) {
    const tabs = Array.from(root.querySelectorAll('[role="tab"]'));
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));

    // Índice de escalonamento para os itens de cada painel
    panels.forEach((panel) => {
      panel.querySelectorAll('.features__item').forEach((item, i) => item.style.setProperty('--i', i));
    });

    function select(index, { focus = false } = {}) {
      tabs.forEach((tab, i) => {
        const selected = i === index;
        tab.setAttribute('aria-selected', String(selected));
        tab.tabIndex = selected ? 0 : -1;
        panels[i].hidden = !selected;
      });

      const panel = panels[index];
      panel.classList.remove('is-entering');
      void panel.offsetWidth; // reinicia a animação mesmo se a mesma aba voltar
      panel.classList.add('is-entering');

      if (focus) tabs[index].focus();
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        const keys = {
          ArrowRight: index + 1,
          ArrowDown: index + 1,
          ArrowLeft: index - 1,
          ArrowUp: index - 1,
          Home: 0,
          End: tabs.length - 1,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        select((keys[event.key] + tabs.length) % tabs.length, { focus: true });
      });
    });
  }

  SM.tabs = {
    init() {
      document.querySelectorAll('[data-tabs]').forEach(setup);
    },
  };
})((window.SM = window.SM || {}));
