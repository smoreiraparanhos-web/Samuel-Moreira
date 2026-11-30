# Samuel Moreira — Soluções Digitais

Site de apresentação comercial em página única. HTML5 semântico, CSS3 e JavaScript puro, sem build, sem dependências, sem frameworks.

Para ver: abra `index.html` no navegador (funciona por `file://`) ou rode um servidor local:

```bash
python3 -m http.server 8123   # depois: http://localhost:8123
```

## Antes de publicar

Tudo que depende de você está em **`js/config.js`**. Enquanto um campo estiver vazio, o site esconde o que depende dele em vez de mostrar algo quebrado.

| Item | Onde | O que acontece se ficar vazio |
| --- | --- | --- |
| Número do WhatsApp | `whatsappNumber` em `js/config.js` (com DDD, ex.: `51999999999`) | Os botões levam ao formulário; o formulário avisa que o envio por WhatsApp ainda não está ativo |
| E-mail | `email` | Bloco de contato do rodapé fica oculto |
| Instagram, LinkedIn etc. | `social` | Bloco de redes do rodapé fica oculto |
| Link e status de cada demonstração | `demos` (`status: 'demo'` ou `'delivered'`) | Cartão aparece sem link, só com "Quero algo parecido" |

Conferir no conteúdo (`index.html`):

- **Preços** R$ 597, R$ 397 e R$ 39 vieram do seu briefing como valores iniciais. Confirme antes de publicar.
- **Kit digital**: o briefing não define o conteúdo. O texto atual ("Material digital pronto para usar", "Orientações de utilização") é um rascunho; troque pelo que você realmente entrega.
- **Listas "Inclui"** dos três produtos: revise item por item.
- **BM Eletrônicos e JM Açaí**: as descrições só dizem o segmento porque não havia arquivos dos projetos. Acrescente características reais quando quiser.
- **Manutenção**: sem preço de propósito, conforme o briefing.
- **Seção Sobre**: usa a marca "sm." no lugar de foto. Se quiser uma foto, troque o `.about__mark`.

Ao ter o domínio:

1. `og:url`, `og:image` e `twitter:image` no `<head>` precisam de URL absoluta (hoje são relativas).
2. Adicione `<link rel="canonical">`, `robots.txt` e `sitemap.xml`.
3. Em `JSON-LD`, inclua `url` (e `telephone`/`sameAs` se existirem).
4. Hospedagem estática serve (Netlify, Cloudflare Pages, GitHub Pages, Hostinger). Basta enviar a pasta inteira.

## Estrutura

```
index.html          conteúdo e semântica
css/
  variables.css     tokens: cores, tipografia, espaçamento, temas por seção
  reset.css         normalização e regras de toque
  global.css        fontes, tipografia base, container, animação de entrada
  components.css    botões, cabeçalho, menu mobile, formulário
  sections.css      layout de cada seção
  mockups.css       telas desenhadas em CSS (hero e serviços)
  responsive.css    breakpoints (≥30rem, ≥48rem, ≥64rem, ≥100rem)
js/
  config.js         ÚNICO arquivo que você edita para publicar
  navigation.js     barra de progresso, menu mobile, destaque da seção atual
  interactions.js   revelação ao rolar, abas do hero, demo de personalização
  contact.js        formulário, links de WhatsApp, rodapé
  main.js           ano do rodapé, demos, inicialização
assets/             fontes (self-hosted), ícones, imagens
```

## Decisões técnicas e por quê

**Tokens em camadas.** `variables.css` define a paleta bruta (`--c-ink`, `--c-signal`...) e, separado, tokens *semânticos* (`--bg`, `--fg`, `--fg-muted`, `--accent`). Cada seção troca de tema apenas com `data-theme="dark|surface|light|wine"`, que redefine os semânticos. Os componentes nunca citam cor bruta; por isso um botão funciona em fundo escuro, claro ou vinho sem CSS extra. Trocar a identidade visual inteira é editar um arquivo.

**Mobile-first.** O CSS base é o do celular; `responsive.css` só acrescenta. É mais leve para quem tem tela pequena e evita desfazer regras de desktop.

**Mockups em CSS com `cqw`.** As telas do hero e dos serviços são `div`s, não imagens. Cada tela é um *container* (`container-type: inline-size`) e usa unidades `cqw`, então tudo dentro escala proporcionalmente ao tamanho da tela, de 320px a 1680px, sem nenhum JavaScript e sem pixelar. Elas são `aria-hidden`: são ilustração, não conteúdo.

**Scripts clássicos, sem módulos ES.** Cada arquivo é uma IIFE que se registra em `window.SM`. Módulos (`type="module"`) são bloqueados em `file://` pelo navegador; assim, você consegue abrir o `index.html` direto da pasta. Todos usam `defer`, então não bloqueiam a renderização.

**Aprimoramento progressivo.** Um script inline no `<head>` adiciona a classe `js` ao `<html>`. Animações de entrada e revelação só existem sob `.js`, então sem JavaScript o conteúdo continua visível. Tudo respeita `prefers-reduced-motion`.

**Contato honesto.** Os botões "Solicitar…" têm `data-wa`. Com número configurado, viram links `wa.me` com mensagem pronta; sem número, rolam até o formulário já preenchido com o interesse. Nenhum botão é decorativo.

**Acessibilidade.** Link de pular para o conteúdo, `aria-expanded` no menu, `inert` no menu fechado (impede foco em itens invisíveis), foco preso dentro do menu aberto, Esc para fechar, `aria-current` na seção ativa, validação nativa com mensagens em texto, foco visível em tudo.

**Detalhes de celular.** `100svh` no hero (não estoura com a barra de endereço), inputs com 16px (o iOS não dá zoom ao focar), `:hover` só em dispositivos com mouse (`(hover:hover) and (pointer:fine)`), sem flash cinza ao tocar, `env(safe-area-inset-*)` para o entalhe.

**Fontes locais.** Bricolage Grotesque (títulos) e Geist (texto) estão em `assets/fonts`, só subconjunto latino, sem requisição a terceiros (mais rápido e sem questão de LGPD com Google Fonts). Licenças OFL incluídas.

## Testado

Console sem erros via `http` e `file://`; 33 verificações funcionais (âncoras, abas do hero, demo de personalização, pré-preenchimento do formulário, validação, fluxo de WhatsApp com e sem número, menu mobile, movimento reduzido); sem rolagem horizontal em 390, 768, 1440 e 1680px.

**Não testado em aparelho real.** Os comportamentos de toque (zoom em input, barra de endereço, teclado) foram implementados conforme o padrão, mas só se confirmam no seu celular: abra o site pelo IP da sua máquina na mesma rede e verifique.
