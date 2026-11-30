/* ==========================================================================
   ui/contact.js — Tudo que leva o visitante até uma conversa

   • Botões [data-wa] (soluções, projetos):
       - com WhatsApp configurado → abrem o WhatsApp com a mensagem pronta;
       - sem configuração → levam ao formulário, já preenchido com o interesse.
   • Formulário: valida, organiza a mensagem e abre o WhatsApp.
     Sem número configurado, não finge enviar: mostra a mensagem montada e
     oferece copiá-la.
   • Rodapé: contato e redes só aparecem se estiverem em config.js.
   ========================================================================== */

(function (SM) {
  'use strict';

  const config = SM.config || {};
  const EXTERNAL_ICON = '<svg class="icon" aria-hidden="true"><use href="#i-external"></use></svg>';

  /* ---- Utilidades ------------------------------------------------------------ */

  const isHttpUrl = (value) => typeof value === 'string' && /^https?:\/\//i.test(value.trim());
  const digitsOf = (value) => String(value || '').replace(/\D/g, '');

  // Aceita "51 99999-9999" ou "5551999999999" e devolve só dígitos com 55 na frente
  function siteNumber() {
    let digits = digitsOf(config.whatsappNumber);
    if (!digits) return '';
    if (digits.length <= 11) digits = `55${digits}`;
    return digits.length >= 12 && digits.length <= 13 ? digits : '';
  }

  function whatsappUrl(text) {
    const number = siteNumber();
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(text)}` : '';
  }

  function formatPhone(digits) {
    const local = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;
    const match = local.match(/^(\d{2})(\d{4,5})(\d{4})$/);
    return match ? `(${match[1]}) ${match[2]}-${match[3]}` : digits;
  }

  const compose = (extra) => [config.greeting, extra || config.defaultMessage].filter(Boolean).join(' ').trim();

  // Abre em nova aba dentro do gesto do usuário (não é barrado por bloqueador de pop-up)
  function openExternal(url) {
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  }

  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (error) {
      // Navegadores antigos ou contexto sem permissão (ex.: file://)
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      return ok;
    }
  }

  /* ---- Formulário --------------------------------------------------------------- */

  function initForm() {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return null;

    const status = form.querySelector('[data-form-status]');
    const fields = {
      nome: form.elements.nome,
      whatsapp: form.elements.whatsapp,
      tipo: form.elements.tipo,
      mensagem: form.elements.mensagem,
    };

    const rules = {
      nome: (value) => {
        if (!value) return 'Informe seu nome.';
        return value.length >= 2 ? '' : 'Informe seu nome completo ou como prefere ser chamado.';
      },
      whatsapp: (value) => {
        const digits = digitsOf(value);
        if (!digits) return 'Informe seu WhatsApp para o retorno.';
        const local = digits.startsWith('55') && digits.length > 11 ? digits.slice(2) : digits;
        return local.length === 10 || local.length === 11 ? '' : 'Informe o número com DDD, por exemplo (51) 99999-9999.';
      },
      mensagem: (value) => {
        if (!value) return 'Conte um pouco sobre o que você precisa.';
        return value.length >= 10 ? '' : 'Escreva ao menos 10 caracteres.';
      },
    };

    function setStatus(state, build) {
      status.replaceChildren();
      if (state) status.dataset.state = state;
      else delete status.dataset.state;
      if (build) build(status);
    }

    function setError(name, message) {
      const control = fields[name];
      const output = form.querySelector(`[data-error-for="${name}"]`);
      control.closest('.field').classList.toggle('has-error', Boolean(message));
      if (message) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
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

    // Máscara leve: (51) 99999-9999 enquanto digita, sem impedir colar com +55
    fields.whatsapp.addEventListener('input', () => {
      const digits = digitsOf(fields.whatsapp.value).slice(0, 13);
      const local = digits.length > 11 && digits.startsWith('55') ? digits.slice(2) : digits.slice(0, 11);
      let out = local;
      if (local.length > 2) out = `(${local.slice(0, 2)}) ${local.slice(2)}`;
      if (local.length > 6) {
        const split = local.length === 11 ? 7 : 6;
        out = `(${local.slice(0, 2)}) ${local.slice(2, split)}-${local.slice(split)}`;
      }
      fields.whatsapp.value = out;
    });

    // O erro some assim que o visitante volta a digitar
    Object.keys(rules).forEach((name) => {
      fields[name].addEventListener('input', () => {
        if (fields[name].closest('.field').classList.contains('has-error')) setError(name, '');
        setStatus('');
      });
    });

    function buildMessage() {
      const lines = [
        `${config.greeting || 'Olá!'} Vim pelo seu site.`,
        '',
        `*Nome:* ${fields.nome.value.trim()}`,
        `*WhatsApp:* ${formatPhone(digitsOf(fields.whatsapp.value))}`,
        `*Tipo de projeto:* ${fields.tipo.value}`,
        '',
        '*Sobre o projeto:*',
        fields.mensagem.value.trim(),
      ];
      return lines.join('\n');
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const invalid = validate();
      if (invalid) {
        invalid.focus();
        setStatus('error', (box) => { box.textContent = 'Revise os campos destacados.'; });
        return;
      }

      const message = buildMessage();
      const url = whatsappUrl(message);

      if (url) {
        openExternal(url);
        setStatus('ok', (box) => { box.textContent = 'Abrindo o WhatsApp com a sua mensagem. Revise e toque em enviar.'; });
        return;
      }

      // Sem número configurado: nada de envio simulado
      console.warn('[config] Defina whatsappNumber em js/config.js para ativar o envio pelo WhatsApp.');
      setStatus('error', (box) => {
        const text = document.createElement('p');
        text.textContent = 'O envio pelo WhatsApp ainda não está disponível neste site. Sua mensagem foi organizada abaixo; você pode copiá-la.';
        const pre = document.createElement('pre');
        pre.textContent = message;
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn btn--ghost';
        button.textContent = 'Copiar mensagem';
        button.addEventListener('click', async () => {
          button.textContent = (await copy(message)) ? 'Mensagem copiada' : 'Não foi possível copiar';
        });
        box.append(text, pre, button);
      });
    });

    return { fields };
  }

  /* ---- Botões [data-wa] ------------------------------------------------------------ */

  function initActionLinks(formApi) {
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
      window.setTimeout(() => nome.focus({ preventScroll: true }), 700);
    }

    document.querySelectorAll('[data-wa]').forEach((link) => {
      const url = whatsappUrl(compose(link.dataset.message));
      if (url) {
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
      } else {
        link.addEventListener('click', () => prefill(link));
      }
    });

    // Atalho direto: só existe se o WhatsApp estiver configurado
    const direct = document.querySelector('[data-wa-direct]');
    const directUrl = whatsappUrl(compose());
    if (direct && directUrl) {
      direct.href = directUrl;
      direct.hidden = false;
    }
  }

  /* ---- Rodapé: somente o que estiver configurado -------------------------------------- */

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
      const number = siteNumber();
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
