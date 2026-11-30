/* ==========================================================================
   config.js — Dados que mudam sem tocar no design ou na lógica.

   ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR ANTES DE PUBLICAR.
   Campos vazios ('') fazem o item correspondente simplesmente não aparecer
   no site: nada é inventado e nenhum botão fica sem ação.
   ========================================================================== */

window.SM = window.SM || {};

window.SM.config = {
  /* WhatsApp que recebe os pedidos de orçamento.
     Formato: código do país + DDD + número, só dígitos (55 + DDD + número).
     Enquanto estiver vazio, os botões levam ao formulário de contato. */
  whatsappNumber: '',

  /* Abertura de toda mensagem enviada ao WhatsApp. */
  greeting: 'Olá, Samuel!',

  /* Texto usado quando o visitante clica no botão de WhatsApp sem preencher nada. */
  defaultMessage: 'Vim pelo seu site e gostaria de falar sobre um projeto.',

  /* E-mail público (opcional). Aparece no rodapé quando preenchido. */
  email: '',

  /* Redes sociais (opcional). Use o endereço completo, começando por https://
     Só aparecem no rodapé as redes preenchidas. */
  social: {
    instagram: '',
    linkedin: '',
    github: '',
  },

  /* Demonstrações. A chave é o valor de data-demo no index.html.
     url    → endereço publicado do projeto; preenchido, aparece "Ver projeto publicado".
     status → 'demo' (projeto demonstrativo) ou 'delivered' (trabalho realizado).
              Só use 'delivered' para projetos que de fato foram entregues a um cliente. */
  demos: {
    'colher-de-prosa': { url: '', status: 'demo' },
    'bm-eletronicos': { url: '', status: 'demo' },
    'jm-acai': { url: '', status: 'demo' },
    'barbearia': { url: '', status: 'demo' },
  },
};
