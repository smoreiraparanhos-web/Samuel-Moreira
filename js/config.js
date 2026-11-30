/* ==========================================================================
   config.js — Dados que mudam sem tocar no design ou na lógica.

   ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR ANTES DE PUBLICAR.
   Campos vazios ('') fazem o item correspondente simplesmente não aparecer:
   nada é inventado e nenhum botão fica sem ação.
   ========================================================================== */

window.SM = window.SM || {};

window.SM.config = {
  /* WhatsApp que recebe as mensagens do site.
     Formato: só dígitos, com DDD (ex.: '51999999999') ou com 55 na frente.
     Enquanto estiver vazio:
     • os botões "Solicitar…" e "Quero algo parecido" levam ao formulário;
     • o formulário valida e monta a mensagem, mas oferece copiá-la em vez
       de abrir o WhatsApp (não existe envio simulado). */
  whatsappNumber: '51996263127',

  /* Abertura de toda mensagem enviada ao WhatsApp. */
  greeting: 'Olá, Samuel!',

  /* Texto usado quando o visitante chama no WhatsApp sem preencher nada. */
  defaultMessage: 'Vim pelo seu site e gostaria de falar sobre um projeto.',

  /* E-mail público (opcional). Aparece no rodapé quando preenchido. */
  email: '',

  /* Redes sociais (opcional). Endereço completo, começando por https://
     Só aparecem no rodapé as redes preenchidas. */
  social: {
    instagram: '',
    linkedin: '',
    github: 'https://github.com/smoreiraparanhos-web',
  },

  /* Status de cada projeto do portfólio. A chave é o data-demo no index.html.
     'demo'      → "Projeto de portfólio"
     'delivered' → "Trabalho realizado" — use só para projetos de fato
                   entregues a um cliente.
     Os endereços publicados ficam no próprio HTML (visíveis sem JavaScript
     e para buscadores). */
  demos: {
    'locomotiva': { status: 'demo' },
    'mare-de-essencias': { status: 'demo' },
    'acsa': { status: 'demo' },
    'barbearia': { status: 'demo' },
    'colher-de-prosa': { status: 'demo' },
    'bm-eletronicos': { status: 'demo' },
    'jm-acai': { status: 'demo' },
  },
};
