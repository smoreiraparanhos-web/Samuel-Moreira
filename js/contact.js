/* ==========================================================================
   contact.js — Tudo que leva o visitante até uma conversa

   Fluxo:
   • Botões [data-wa] (produtos, demonstrações, manutenção)
       - com WhatsApp configurado → abrem o WhatsApp com a mensagem pronta;
       - sem configuração → levam ao formulário, já preenchido.
   • Formulário → valida, monta a mensagem e abre o WhatsApp.
   • Rodapé → mostra contato e redes só se estiverem em config.js.
   Nenhum número de contato é inventado: sem config, nada é exibido.
   ========================================================================== */

(function (SM) {
  'use strict';

  const config = SM.config || {};
  const EXTERNAL_ICON = '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg>';

  /* ---- Utilidades ------------------------------------------------------------- */

  function isHttpUrl(value) {
    return typeof value === 'string' && /^https?:\/\//i.test(value.trim());
  }

  // Aceita "51 99999-9999" ou "5551999999999" e devolve só dígitos com o 55 na frente
  function whatsappNumber() {
    let digits = String(config.whatsappNumber || '').replace(/\D/g, '');
    if (!digits) return '';
    if (digits.length <= 11) digits = '55' + digits;
    return digits.length >= 12 && digits.length <= 13 ? digits : '';
  }

  function whatsappUrl(text) {
    const number = whatsappNumber();
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : '';
  }

  function formatPhone(digits) {
    const match = digits.match(/^55(\d{2})(\d{4,5})(\d{4})$/);
    return match ? `+55 (${match[1]}) ${match[2]}-${match[3]}` : `+${digits}`;
  }

  const compose = (extra) =>
    [config.greeting, extra || config.defaultMessage].filter(Boolean).join(' ').trim();

  /* ---- Formulário ----------------------------------------------------------------- */

  function initForm() {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return null;

    const status = form.querySelector('[data-form-status]');
    const fields = {
      nome: form.elements.nome,
      tipo: form.elements.tipo,
      mensagem: form.elements.mensagem,
    };

    const rules = {
      nome: (value) => (value ? '' : 'Informe seu nome.'),
      mensagem: (value) => {
        if (!value) return 'Conte um pouco sobre o seu negócio.';
        return value.length >= 10 ? '' : 'Escreva ao menos 10 caracteres.';
      },
    };

    function setStatus(text, state) {
      status.textContent = text;
      if (state) status.dataset.state = state;
      else delete status.dataset.state;
    }

    function setError(name, message) {
      const control = fields[name];
      const wrapper = control.closest('.field');
      const output = form.querySelector(`[data-error-for="${name}"]`);

      wrapper.classList.toggle('has-error', Boolean(message));
      control.toggleAttribute('aria-invalid', Boolean(message));
      if (message) control.setAttribute('aria-invalid', 'true');
      output.textContent = message;
      output.hidden = !message;
    }

    function validate() {
      let firstInvalid = null;
      Object.keys(rules).forEach((name) => {
        const message = rules[name](fields[name].value.trim());
        setError(name, message);
        if (message && !firstInvalid) firstInvalid = fields[name];
      });
      return firstInvalid;
    }

    // O erro some assim que o visitante volta a digitar
    Object.keys(rules).forEach((name) => {
      fields[name].addEventListener('input', () => {
        if (fields[name].closest('.field').classList.contains('has-error')) setError(name, '');
        setStatus('');
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const invalid = validate();
      if (invalid) {
        invalid.focus();
        setStatus('Revise os campos destacados.', 'error');
        return;
      }

      const lines = [`${config.greeting || ''} Meu nome é ${fields.nome.value.trim()}.`.trim()];
      if (fields.tipo.value !== 'Ainda não sei') lines.push(`Tenho interesse em: ${fields.tipo.value}.`);
      lines.push(fields.mensagem.value.trim());

      const url = whatsappUrl(lines.join('\n'));

      if (!url) {
        console.warn('[config] Defina whatsappNumber em js/config.js para ativar o envio ao WhatsApp.');
        setStatus('O envio pelo WhatsApp ainda não foi configurado neste site. Defina o número em js/config.js.', 'error');
        return;
      }

      // Um <a> clicado dentro do gesto do usuário não é barrado por bloqueadores de pop-up
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.click();

      setStatus('Abrindo o WhatsApp com a sua mensagem.', 'ok');
    });

    return { form, fields };
  }

  /* ---- Botões [data-wa] -------------------------------------------------------------- */

  function initActionLinks(formApi) {
    const links = document.querySelectorAll('[data-wa]');
    let lastPrefill = '';

    function prefill(link) {
      if (!formApi) return;
      const { tipo, mensagem, nome } = formApi.fields;
      const interest = link.dataset.interest;
      const message = link.dataset.message;

      if (interest && Array.from(tipo.options).some((option) => option.value === interest)) {
        tipo.value = interest;
      }

      // Não sobrescreve o que a pessoa já escreveu
      if (message && (!mensagem.value.trim() || mensagem.value === lastPrefill)) {
        mensagem.value = message;
        lastPrefill = message;
      }

      // preventScroll: a rolagem suave até #contato continua sem ser interrompida
      window.setTimeout(() => nome.focus({ preventScroll: true }), 600);
    }

    links.forEach((link) => {
      const text = compose(link.dataset.message);
      const url = whatsappUrl(text);

      if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        link.addEventListener('click', () => prefill(link));
      }
    });

    // Link alternativo do formulário: só existe se o WhatsApp estiver configurado
    const direct = document.querySelector('[data-wa-direct]');
    if (direct) {
      const url = whatsappUrl(compose());
      if (url) {
        direct.href = url;
        direct.hidden = false;
      }
    }
  }

  /* ---- Rodapé: contato e redes (somente o que estiver configurado) -------------------- */

  function addFooterLink(list, href, label, external) {
    const item = document.createElement('li');
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.textContent = label;
    if (external) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.insertAdjacentHTML('beforeend', ` ${EXTERNAL_ICON}`);
    }
    item.appendChild(anchor);
    list.appendChild(item);
  }

  function initFooter() {
    const contactBox = document.querySelector('[data-footer-contact]');
    const socialBox = document.querySelector('[data-footer-social]');

    if (contactBox) {
      const list = contactBox.querySelector('[data-contact-list]');
      const number = whatsappNumber();

      if (number) addFooterLink(list, whatsappUrl(compose()), `WhatsApp ${formatPhone(number)}`, true);
      if (config.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.email)) {
        addFooterLink(list, `mailto:${config.email}`, config.email, false);
      }
      contactBox.hidden = !list.children.length;
    }

    if (socialBox) {
      const list = socialBox.querySelector('[data-social-list]');
      const names = { instagram: 'Instagram', linkedin: 'LinkedIn', github: 'GitHub' };

      Object.keys(names).forEach((key) => {
        const url = config.social && config.social[key];
        if (isHttpUrl(url)) addFooterLink(list, url.trim(), names[key], true);
      });
      socialBox.hidden = !list.children.length;
    }
  }

  SM.contact = {
    init() {
      const formApi = initForm();
      initActionLinks(formApi);
      initFooter();
    },
  };
})((window.SM = window.SM || {}));
