/* ==========================================================================
   motion/hero-field.js — Campo de pontos e conexões do hero

   O elemento de movimento independente do site: pontos em deriva lenta, cada
   um com velocidade e direção próprias; quando dois se aproximam, uma linha
   fina os conecta. Alguns pontos brilham em vinho. O cursor afasta os
   pontos próximos, com suavidade.

   Custos sob controle:
   • quantidade proporcional à área (menos pontos no celular);
   • densidade de pixels limitada a 1.5 (telas 3x não triplicam o trabalho);
   • só desenha com o hero visível e a aba ativa (o scheduler dorme);
   • movimento reduzido: um quadro estático; aparelho limitado: desligado.
   ========================================================================== */

(function (SM) {
  'use strict';

  const LINK_DISTANCE = 130;
  const POINTER_RADIUS = 170;

  function create(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    let width = 0;
    let height = 0;
    let nodes = [];
    const pointer = { x: -9999, y: -9999 };

    function seed() {
      const count = Math.round(Math.min(Math.max((width * height) / 17000, 22), 72));
      nodes = Array.from({ length: count }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = 0.05 + Math.random() * 0.12;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: 0.6 + Math.random() * 1.1,
          glow: Math.random() < 0.12,
          ox: 0, // deslocamento causado pelo cursor
          oy: 0,
        };
      });
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    }

    function step(dt) {
      nodes.forEach((n) => {
        n.x += n.vx * dt;
        n.y += n.vy * dt;
        // Volta pelo lado oposto: o campo nunca esvazia
        if (n.x < -20) n.x = width + 20;
        else if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        else if (n.y > height + 20) n.y = -20;

        const dx = n.x - pointer.x;
        const dy = n.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        let tx = 0;
        let ty = 0;
        if (dist < POINTER_RADIUS && dist > 0) {
          const force = (1 - dist / POINTER_RADIUS) * 26;
          tx = (dx / dist) * force;
          ty = (dy / dist) * force;
        }
        n.ox += (tx - n.ox) * 0.08 * dt;
        n.oy += (ty - n.oy) * 0.08 * dt;
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        const ax = a.x + a.ox;
        const ay = a.y + a.oy;
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = ax - (b.x + b.ox);
          const dy = ay - (b.y + b.oy);
          const dist = dx * dx + dy * dy;
          if (dist < LINK_DISTANCE * LINK_DISTANCE) {
            const alpha = (1 - Math.sqrt(dist) / LINK_DISTANCE) * 0.16;
            ctx.strokeStyle = a.glow || b.glow ? `rgba(226,84,108,${alpha * 1.6})` : `rgba(241,235,227,${alpha})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(b.x + b.ox, b.y + b.oy);
            ctx.stroke();
          }
        }
      }

      nodes.forEach((n) => {
        ctx.fillStyle = n.glow ? 'rgba(255,138,156,0.9)' : 'rgba(241,235,227,0.45)';
        ctx.beginPath();
        ctx.arc(n.x + n.ox, n.y + n.oy, n.glow ? n.r + 0.6 : n.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    return {
      resize,
      frame(dt) {
        step(dt);
        draw();
      },
      draw,
      setPointer(nx, ny) {
        // nx/ny chegam normalizados (-0.5 a 0.5) relativos à janela
        const box = canvas.getBoundingClientRect();
        pointer.x = (nx + 0.5) * window.innerWidth - box.left;
        pointer.y = (ny + 0.5) * window.innerHeight - box.top;
      },
    };
  }

  SM.heroField = null;

  SM.heroFieldInit = function init() {
    const canvas = document.querySelector('[data-field]');
    if (!canvas) return;

    if (SM.env.lowPower) {
      canvas.hidden = true;
      return;
    }

    const field = create(canvas);
    if (!field) return;
    field.resize();

    if (SM.env.reducedMotion.matches) {
      field.draw();
      return;
    }

    SM.heroField = field;
    let stop = null;

    SM.scheduler.watch(canvas, (visible) => {
      if (visible && !stop) stop = SM.scheduler.add(field.frame);
      if (!visible && stop) {
        stop();
        stop = null;
      }
    });

    let resizeTimer = 0;
    let lastWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      // No celular, a barra de endereço muda a altura ao rolar: só a largura dispara novo cálculo
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(field.resize, 200);
    }, { passive: true });
  };
})((window.SM = window.SM || {}));
