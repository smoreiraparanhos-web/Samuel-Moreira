# Samuel Moreira — Soluções Digitais

Site de apresentação de um estúdio digital independente. HTML semântico, CSS e JavaScript puros, sem frameworks. Um script de build (esbuild, só em desenvolvimento) junta e minifica os arquivos para publicação.

Para ver: abra `index.html` no navegador (funciona por `file://`) ou rode um servidor local:

```bash
python3 -m http.server 8123
```

Depois acesse `http://localhost:8123`.

## Editando o site

O site publicado carrega só `css/site.min.css` e `js/site.min.js`, gerados a partir de `css/` e `js/`. Depois de editar qualquer CSS ou JS:

```bash
npm install
```

(só na primeira vez)

```bash
npm run build
```

O build também atualiza a versão (`?v=`) dos arquivos no `index.html` e no `404.html`, para o navegador não usar uma cópia antiga, e recalcula o hash do script inline na política de segurança. **`js/config.js` não precisa de build**: edite e publique.

## Antes de publicar

Tudo que depende de você está em **`js/config.js`**. Campo vazio = o item correspondente não aparece; nada é inventado.

| Item | Campo | Enquanto estiver vazio |
| --- | --- | --- |
| Número do WhatsApp | `whatsappNumber` (configurado: `51996263127`) | Se esvaziado, botões levam ao formulário e o formulário oferece copiar a mensagem, sem fingir envio |
| E-mail | `email` | Bloco de contato do rodapé fica oculto |
| Redes | `social` | Bloco de redes do rodapé fica oculto. O GitHub (`github.com/smoreiraparanhos-web`) já está preenchido |
| Status dos projetos | `demos` (`'demo'` ou `'delivered'`) | Todos aparecem como "Projeto de portfólio". Use `'delivered'` só para trabalho de fato entregue a um cliente |

Conferir no conteúdo (`index.html`):

- **Preços** mantidos do projeto anterior: Site comercial R$ 597, Landing page R$ 397, Kit digital R$ 39 (todos "a partir de"). Catálogo, loja virtual e manutenção aparecem como "sob orçamento" / "sob consulta" porque não havia valor definido.
- **Kit digital**: o conteúdo ("Material digital pronto para usar", "Orientações de utilização") continua sendo um rascunho herdado. Troque pelo que você realmente entrega.
- **Recursos "opcionais" e "sob orçamento"** nas Soluções (ex.: páginas adicionais, agendamento online, atualização por planilha): foram escritos a partir do que os seus projetos já demonstram. Revise se você quer oferecer cada um.
- **Barbearia**: `https://smoreiraparanhos-web.github.io/rodriguesthebarber/` (confirmado pelo autor).

## SEO, segurança e desempenho

- **Título** com 54 caracteres e **meta descrição** com 153 (limites recomendados: 60 e 160).
- **robots.txt**, **sitemap.xml** e **404.html** com a identidade do site. A 404 usa caminhos absolutos (`/Samuel-Moreira/...`) porque o GitHub Pages a serve em qualquer endereço inexistente.
- **Dados estruturados** (`ProfessionalService`) só com o que o site já mostra: nome, telefone, imagem e GitHub.
- **Content-Security-Policy** por meta tag: só recursos do próprio site, nenhum script de terceiros, script inline liberado por hash. Também `referrer` estrito e HTTPS forçado (HSTS, já fornecido pelo GitHub Pages).
- **Limites do GitHub Pages** (não resolvíveis por código): não permite cabeçalhos HTTP próprios, então proteção contra exibição do site dentro de outro site (`frame-ancestors`/`X-Frame-Options`) e cache maior que 10 minutos exigem outra hospedagem (Cloudflare Pages, Netlify) ou um domínio próprio atrás da Cloudflare.
- **Carregamento**: 1 CSS e 2 JS em vez de 32 arquivos; inicialização em três tempos (imediato, ocioso, após o load); fonte de títulos reduzida a 30 KB; capturas em 600/800/1200 px e 260/520 px com `srcset`.
- **Lighthouse (celular), servido como no GitHub Pages**: Desempenho 97, Acessibilidade 100, Boas práticas 100, SEO 100. Antes: 85, 97, 100, 100.

## Conceito de texto

**"Você sonha. Eu realizo."** é a frase do hero e assina o rodapé. O manifesto ("Não basta estar na internet. Sua marca precisa ter presença…") acende palavra por palavra na rolagem; Sobre e Contato usam os textos do briefing de reformulação. As demais seções falam de forma objetiva sobre serviço, processo e preço.

## Ordem da página

Hero → faixa de segmentos → Manifesto → 01 Projetos → 02 Soluções digitais (5, cada uma com benefício prático e característica técnica) → 03 Como funciona → 04 Investimento → 05 Diferenciais → 06 Sobre → 07 Dúvidas frequentes → 08 Contato.

## Paleta

Os seis valores do briefing (`#0B0B0D`, `#17171B`, `#777780`, `#F5F4F1`, `#8E2438`, `#B52E45`) são usados exatamente em fundos, superfícies, botões e destaques. O cinza e o vinho originais não alcançam o contraste mínimo de 4.5:1 em texto pequeno (4.0–4.4:1 e 3.2:1), então existem três tons de leitura derivados em `tokens.css`: `#8E8E97` (cinza sobre escuro), `#5E5E66` (cinza sobre claro) e `#E35A71` (vinho sobre escuro).

## Código aberto

Cada um dos 7 projetos tem o link "Ver código" para o repositório público no GitHub, e a seção de Projetos tem um link para o perfil com todos os repositórios. Os outros repositórios da conta (Luna, LS-Store, gas-de-bairro etc.) não aparecem individualmente, por escolha de curadoria.

## Estrutura

```
index.html              conteúdo e semântica (uma página, 11 seções)
css/
  site.min.css          GERADO pelo build: é o que o site carrega
  reset.css             normalização e regras de toque
  tokens.css            decisões de design: paleta, tipografia, espaço, movimento, temas
  base.css              fontes, tipografia base, layout, utilitários
  motion.css            linguagem de movimento (entrada, escrita, revelação, deriva, linha)
  components.css        botões, links, chips, marcadores, formulário
  sections/             um arquivo por seção, cada um com seus próprios breakpoints
js/
  config.js             ÚNICO arquivo que você edita para publicar (sem build)
  site.min.js           GERADO pelo build: é o que o site carrega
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
tools/build.mjs         junta e minifica CSS e JS; atualiza versões e o hash da CSP
robots.txt, sitemap.xml, 404.html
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
