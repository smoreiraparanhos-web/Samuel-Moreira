# Samuel Paranhos — Sites para negócios locais

Site de trabalho do Samuel Paranhos, que faz sites para o comércio de Eldorado do Sul e região. HTML semântico, CSS e JavaScript puros: sem build, sem dependências, sem frameworks.

Para ver: abra `index.html` no navegador (funciona por `file://`) ou rode um servidor local:

```bash
python3 -m http.server 8123
```

Depois acesse `http://localhost:8123`.

## Antes de publicar

Tudo que depende de você está em **`js/config.js`**. Campo vazio = o item correspondente não aparece; nada é inventado.

| Item | Campo | Enquanto estiver vazio |
| --- | --- | --- |
| Número do WhatsApp | `whatsappNumber` (configurado: `51996263127`) | Se esvaziado, botões levam ao formulário e o formulário oferece copiar a mensagem, sem fingir envio |
| E-mail | `email` | Bloco de contato do rodapé fica oculto |
| Redes | `social` | Bloco de redes do rodapé fica oculto. O GitHub (`github.com/smoreiraparanhos-web`) já está preenchido |
| Status dos projetos | `demos` (`'demo'` ou `'delivered'`) | Sem status, o selo fica como está no HTML. "demo" mostra "Projeto conceito". Use `'delivered'` só para trabalho de fato entregue a um cliente |

Conferir no conteúdo (`index.html`):

- **Preços** aprovados em 14/12/2026: Essencial R$ 690, Profissional R$ 1.290, Premium a partir de R$ 2.490 e Manutenção R$ 99/mês (opcional). O que entra em cada pacote está na seção Preços; revise se quiser mudar algo.
- **Trabalhos**: Rodrigues TheBarber é cliente real (`delivered`). Lume Pizzaria, Tostado Burger, Locomotiva, JM Açaí e BM Eletrônicos são projetos conceito (`demo`). Acsa entra quando houver fotos reais dos vestidos; Maré de Essências fica de fora enquanto vira loja.
- **Barbearia**: `https://smoreiraparanhos-web.github.io/rodriguesthebarber/` (confirmado pelo autor).

## Conceito de texto

O hero fala com o dono do negócio: **"Seu cliente acha, marca e pede."** Os textos evitam termos técnicos; o que é técnico fica nas Dúvidas frequentes, em linguagem simples.

## Ordem da página

Hero → faixa de segmentos → Manifesto → 01 Trabalhos → 02 Soluções digitais (5, cada uma com benefício prático e característica técnica) → 03 Como funciona → 04 Preços → 05 Diferenciais → 06 Sobre → 07 Dúvidas frequentes → 08 Contato.

## Paleta

Os seis valores do briefing (`#0B0B0D`, `#17171B`, `#777780`, `#F5F4F1`, `#8E2438`, `#B52E45`) são usados exatamente em fundos, superfícies, botões e destaques. O cinza e o vinho originais não alcançam o contraste mínimo de 4.5:1 em texto pequeno (4.0–4.4:1 e 3.2:1), então existem três tons de leitura derivados em `tokens.css`: `#8E8E97` (cinza sobre escuro), `#5E5E66` (cinza sobre claro) e `#E35A71` (vinho sobre escuro).

## Estrutura

```
index.html              conteúdo e semântica (uma página, 11 seções)
css/
  reset.css             normalização e regras de toque
  tokens.css            decisões de design: paleta, tipografia, espaço, movimento, temas
  base.css              fontes, tipografia base, layout, utilitários
  motion.css            linguagem de movimento (entrada, escrita, revelação, deriva, linha)
  components.css        botões, links, chips, marcadores, formulário
  sections/             um arquivo por seção, cada um com seus próprios breakpoints
js/
  config.js             ÚNICO arquivo que você edita para publicar
  core/env.js           o que o aparelho e o visitante permitem (movimento, ponteiro, energia)
  core/scheduler.js     um único requestAnimationFrame + observadores compartilhados
  motion/split.js       divide títulos em palavras animáveis (acessível)
  motion/reveal.js      marca o que entrou na tela
  motion/scroll-scenes.js  hero que se "explode", manifesto que acende e linha do processo
  motion/pointer.js     magnético, inclinação de prévias + rótulo "Abrir projeto", profundidade do hero
  motion/hero-field.js  campo de pontos em canvas (movimento independente)
  motion/loops.js       pausa animações contínuas fora da tela; faixa de segmentos
  ui/navigation.js      cabeçalho, menu mobile, seção atual
  ui/tabs.js            abas WAI-ARIA (escala de investimento)
  ui/faq.js             animação de abrir/fechar sobre <details>
  ui/demos.js           anatomia, catálogo interativo, personalização, status dos projetos
  ui/contact.js         formulário → WhatsApp, botões de contato, rodapé
  main.js               orquestra a inicialização
assets/
  fonts/                Bricolage Grotesque, Geist, Geist Mono, Newsreader Itálico (OFL, self-hosted)
  images/projects/      capturas reais dos projetos publicados (WebP)
```

## Decisões técnicas

**Tokens em duas camadas.** `tokens.css` define a paleta bruta (`--c-wine`, `--c-glow`…) e tokens semânticos (`--bg`, `--fg`, `--accent`). Componentes só usam os semânticos; a seção de Soluções troca para o tema claro com `data-theme="light"` sem nenhum CSS extra nos componentes.

**Vinho como assinatura.** Uma palavra por título, em serifa itálica, carrega a cor. Botões principais, pontos de estado e a aura do contato completam. O resto é preto, grafite, branco quente e cinza frio.

**CSS por seção, breakpoints junto da seção.** Mudar o layout dos projetos significa abrir um arquivo só. Mobile-first: o CSS base é o do celular; breakpoints em 30, 48, 64 e 90rem só acrescentam.

**Scripts clássicos, sem ES modules.** Cada arquivo é uma IIFE que se registra em `window.SM`. Navegadores bloqueiam `type="module"` em `file://`; assim o site abre direto da pasta. Todos com `defer`.

**Um loop, não vários.** `core/scheduler.js` mantém um único `requestAnimationFrame` que dorme quando nada precisa dele. O canvas do hero, a profundidade por ponteiro e as cenas de rolagem se inscrevem só enquanto estão visíveis.

**Três fontes de movimento sem conflito.** No hero, o ponteiro escreve a propriedade `translate`, a rolagem escreve `--explode` (usado em `transform` da camada) e a deriva anima `transform` de um elemento interno. Como são propriedades/elementos diferentes, somam-se sem um sobrescrever o outro.

**Revelação por máscara observa o pai.** Um elemento com `clip-path: inset(100%)` tem área visível zero e o `IntersectionObserver` nunca o veria entrar. Por isso `reveal.js` observa o elemento pai na variante `mask`.

**Progresso de rolagem genérico.** Qualquer elemento com `data-scrub` recebe `--sp` (0 quando entra por baixo, 1 quando sai por cima), calculado só enquanto está visível. O CSS decide o efeito: a tela dos projetos rola a captura da página inteira, o número de cada serviço se enche de vinho. Novo efeito de rolagem = um atributo no HTML + uma regra no CSS, sem JavaScript novo.

**Faixa com inércia.** A faixa de segmentos não é uma animação CSS fixa: anda devagar sozinha, ganha impulso proporcional à velocidade da rolagem, segue a direção dela e desacelera aos poucos.

**Capturas reais.** As prévias dos projetos são screenshots dos sites publicados: página inteira no navegador (1440px de largura, recortada em 3240px de altura, convertida para 1200×2700 em WebP) e primeira tela no celular (390×844). Nada foi desenhado para parecer uma tela real.

**Contato honesto.** Sem número configurado, o formulário não simula envio: mostra a mensagem organizada e oferece copiá-la.

**Aprimoramento progressivo.** Sem JavaScript, todo o conteúdo aparece (estados iniciais de animação só existem sob `.js`), o painel padrão das Soluções fica visível e o FAQ funciona com `<details>` nativo. Com `prefers-reduced-motion`, nada se move sozinho. Em aparelhos com economia de dados, pouca memória ou poucos núcleos, o canvas e as derivas são desligados.

## Testado

- Rolagem horizontal: zero em 360, 390, 430, 768, 1024, 1280, 1440 e 1920px.
- Console sem erros via `http` e `file://`.
- 45 verificações funcionais (Playwright): menu mobile (abrir, Esc, foco, fechar ao navegar), seção atual, cabeçalho que recolhe, cenas de rolagem, anatomia, catálogo (filtro, busca sem acento, sacola), personalização, abas por teclado, FAQ por mouse e teclado, pré-preenchimento do formulário, validação, máscara de telefone, fluxo sem número (copiar) e com número (URL `wa.me` com a mensagem organizada), movimento reduzido, página sem JavaScript.
- axe-core (WCAG 2 A/AA + boas práticas): sem violações em 1440 e 390px.
- Links dos 7 projetos: todos respondem 200.

**Não testado em aparelho real.** Toque, teclado virtual, barra de endereço e desempenho em celulares modestos só se confirmam no seu celular. Safari também não foi testado (o ambiente tem apenas Chromium).
