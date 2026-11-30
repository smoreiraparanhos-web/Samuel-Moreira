/* ==========================================================================
   core/scheduler.js — Um único requestAnimationFrame para o site inteiro

   Por quê: vários módulos precisam de trabalho por quadro (cena do hero,
   ponteiro, rolagem). Cada um com seu próprio loop disputaria o quadro e
   continuaria rodando à toa. Aqui:
   • existe um loop só, que dorme quando ninguém precisa dele;
   • tarefas se inscrevem e se desinscrevem conforme ficam visíveis;
   • a leitura da rolagem é feita uma vez por quadro e compartilhada.
   ========================================================================== */

(function (SM) {
  'use strict';

  const tasks = new Set();
  let frame = 0;
  let last = 0;

  function tick(now) {
    const dt = Math.min((now - last) / 16.667, 3); // 1 = um quadro a 60 Hz; limita saltos após pausas
    last = now;
    tasks.forEach((task) => task(dt, now));
    frame = tasks.size ? requestAnimationFrame(tick) : 0;
  }

  function add(task) {
    tasks.add(task);
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    return () => tasks.delete(task);
  }

  /* Observa entrada e saída da tela. Um IntersectionObserver por margem,
     compartilhado entre todos os elementos que usam a mesma margem. */
  const observers = new Map();

  function watch(el, callback, rootMargin = '0px') {
    if (!('IntersectionObserver' in window)) {
      callback(true);
      return;
    }
    let entry = observers.get(rootMargin);
    if (!entry) {
      const callbacks = new WeakMap();
      const observer = new IntersectionObserver(
        (items) => items.forEach((item) => {
          const cb = callbacks.get(item.target);
          if (cb) cb(item.isIntersecting, item);
        }),
        { rootMargin }
      );
      entry = { observer, callbacks };
      observers.set(rootMargin, entry);
    }
    entry.callbacks.set(el, callback);
    entry.observer.observe(el);
  }

  /* Rolagem: um listener passivo; os interessados leem SM.scheduler.scrollY. */
  const scrollListeners = new Set();
  let scrollQueued = false;

  function onScroll(listener) {
    scrollListeners.add(listener);
    return () => scrollListeners.delete(listener);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (scrollQueued) return;
      scrollQueued = true;
      requestAnimationFrame(() => {
        scrollQueued = false;
        const y = window.scrollY;
        scrollListeners.forEach((listener) => listener(y));
      });
    },
    { passive: true }
  );

  SM.scheduler = { add, watch, onScroll };
})((window.SM = window.SM || {}));
