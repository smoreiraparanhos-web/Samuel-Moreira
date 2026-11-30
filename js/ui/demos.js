/* ==========================================================================
   ui/demos.js — Visualizações interativas dos serviços e status dos projetos

   1. Anatomia (serviço 01): cada aspecto é um botão; o selecionado destaca a
      parte correspondente do esboço (data-active na visualização).
   2. Catálogo (serviço 02): filtro por categoria, busca e sacola funcionando
      de verdade sobre itens de exemplo, com a prévia da mensagem do pedido.
   3. Personalização (serviço 04): cada grupo de opções grava um data-* no
      contêiner; o CSS troca as variáveis. O JS só descreve o estado.
   4. Projetos: o rótulo de status vem de config.js.
   ========================================================================== */

(function (SM) {
  'use strict';

  function anatomy() {
    document.querySelectorAll('[data-anatomy]').forEach((root) => {
      const view = root.querySelector('[data-anatomy-view]');
      const buttons = Array.from(root.querySelectorAll('.aspect'));

      buttons.forEach((button) => {
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
          const wasActive = button.getAttribute('aria-pressed') === 'true';
          buttons.forEach((b) => b.setAttribute('aria-pressed', 'false'));
          if (wasActive) {
            delete view.dataset.active;
          } else {
            button.setAttribute('aria-pressed', 'true');
            view.dataset.active = button.dataset.part;
          }
        });
      });
    });
  }

  function shop() {
    const root = document.querySelector('[data-shop-demo]');
    if (!root) return;

    const items = Array.from(root.querySelectorAll('.product'));
    const filters = Array.from(root.querySelectorAll('[data-shop-filter]'));
    const search = root.querySelector('[data-shop-search]');
    const empty = root.querySelector('[data-shop-empty]');
    const count = root.querySelector('[data-shop-count]');
    const bag = count.parentElement;
    const order = root.querySelector('[data-shop-order]');
    const cart = new Map();
    let category = 'todos';

    const normalize = (text) => text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

    function applyFilters() {
      const query = normalize(search.value.trim());
      let visible = 0;
      items.forEach((item) => {
        const show = (category === 'todos' || item.dataset.cat === category) && normalize(item.dataset.name).includes(query);
        item.hidden = !show;
        if (show) visible += 1;
      });
      empty.hidden = visible > 0;
    }

    function renderCart() {
      let total = 0;
      const lines = [];
      cart.forEach((qty, name) => {
        total += qty;
        lines.push(`${qty}× ${name}`);
      });
      count.textContent = String(total);
      order.textContent = total
        ? `Olá! Gostaria de fazer um pedido:\n${lines.join('\n')}`
        : 'Adicione produtos para montar o pedido.';
      bag.classList.remove('is-bumped');
      void bag.offsetWidth;
      bag.classList.add('is-bumped');
    }

    filters.forEach((button) => {
      button.addEventListener('click', () => {
        category = button.dataset.shopFilter;
        filters.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
        applyFilters();
      });
    });

    search.addEventListener('input', applyFilters);

    root.addEventListener('click', (event) => {
      const add = event.target.closest('[data-shop-add]');
      if (!add) return;
      const name = add.closest('.product').dataset.name;
      cart.set(name, (cart.get(name) || 0) + 1);
      renderCart();
    });
  }

  function customization() {
    const attrByInput = { 'cd-color': 'color', 'cd-shape': 'shape', 'cd-font': 'font' };
    document.querySelectorAll('[data-custom]').forEach((root) => {
      root.addEventListener('change', (event) => {
        const attr = attrByInput[event.target.name];
        if (attr) root.dataset[attr] = event.target.value;
      });
    });
  }

  function projectStatus() {
    const labels = { demo: 'Projeto de portfólio', delivered: 'Trabalho realizado' };
    const demos = (SM.config && SM.config.demos) || {};
    document.querySelectorAll('[data-demo]').forEach((card) => {
      const entry = demos[card.dataset.demo];
      const status = card.querySelector('[data-demo-status]');
      if (entry && status && labels[entry.status]) status.textContent = labels[entry.status];
    });
  }

  SM.demos = {
    init() {
      anatomy();
      shop();
      customization();
      projectStatus();
    },
  };
})((window.SM = window.SM || {}));
