/* ==========================================================================
   tools/build.mjs — Junta e minifica o CSS e o JavaScript para publicação

   Por quê: o navegador baixa 1 arquivo de CSS e 1 de JS em vez de 32, sem
   comentários nem espaços. Os arquivos-fonte (css/, js/) continuam
   organizados por responsabilidade; o site publicado usa só os gerados.

   Uso:  npm install   (uma vez)
         npm run build (depois de editar qualquer CSS ou JS)

   O que faz:
   1. Concatena os arquivos na ordem abaixo e minifica com esbuild.
   2. Grava css/site.min.css e js/site.min.js.
   3. Atualiza no index.html (e no 404.html) o ?v= de cada arquivo, para o
      navegador não reaproveitar uma versão antiga do cache.
   4. Recalcula o hash do script inline do <head> na Content-Security-Policy.

   js/config.js fica de fora de propósito: é o arquivo que se edita para
   publicar (WhatsApp, redes), e continua legível e sem build.
   ========================================================================== */

import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { transform } from 'esbuild';

const CSS = [
  'css/reset.css',
  'css/tokens.css',
  'css/base.css',
  'css/motion.css',
  'css/components.css',
  'css/sections/header.css',
  'css/sections/hero.css',
  'css/sections/manifesto.css',
  'css/sections/services.css',
  'css/sections/projects.css',
  'css/sections/process.css',
  'css/sections/differentials.css',
  'css/sections/solutions.css',
  'css/sections/about.css',
  'css/sections/faq.css',
  'css/sections/contact.css',
  'css/sections/footer.css',
];

// A ordem importa: core → motion → ui → main
const JS = [
  'js/core/env.js',
  'js/core/scheduler.js',
  'js/motion/split.js',
  'js/motion/reveal.js',
  'js/motion/scroll-scenes.js',
  'js/motion/pointer.js',
  'js/motion/hero-field.js',
  'js/motion/loops.js',
  'js/ui/navigation.js',
  'js/ui/tabs.js',
  'js/ui/faq.js',
  'js/ui/demos.js',
  'js/ui/contact.js',
  'js/main.js',
];

const BANNER = '/* Arquivo gerado por tools/build.mjs: edite os arquivos-fonte e rode npm run build. */\n';
const PAGES = ['index.html', '404.html'];

const read = (path) => readFile(path, 'utf8');
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

async function bundle(files, loader) {
  const source = (await Promise.all(files.map(read))).join(loader === 'js' ? '\n;\n' : '\n');
  const { code } = await transform(source, { loader, minify: true, legalComments: 'none', charset: 'utf8' });
  return BANNER + code;
}

async function updatePage(path, versions) {
  let html;
  try {
    html = await read(path);
  } catch {
    return; // página opcional ainda não criada
  }

  for (const [file, version] of Object.entries(versions)) {
    const pattern = new RegExp(`${file.replace(/[.]/g, '\\.')}(\\?v=[a-f0-9]+)?`, 'g');
    html = html.replace(pattern, `${file}?v=${version}`);
  }

  // CSP: o hash precisa bater com o conteúdo exato do script inline do <head>
  const inline = html.match(/<script>([\s\S]*?)<\/script>/);
  if (inline) {
    const digest = createHash('sha256').update(inline[1]).digest('base64');
    html = html.replace(/'sha256-[A-Za-z0-9+/=]+'/, `'sha256-${digest}'`);
  }

  await writeFile(path, html);
}

const css = await bundle(CSS, 'css');
const js = await bundle(JS, 'js');
await writeFile('css/site.min.css', css);
await writeFile('js/site.min.js', js);

const versions = {
  'css/site.min.css': hash(css),
  'js/site.min.js': hash(js),
  'js/config.js': hash(await read('js/config.js')),
};
for (const page of PAGES) await updatePage(page, versions);

const kb = (text) => (Buffer.byteLength(text) / 1024).toFixed(1);
console.log(`css/site.min.css  ${kb(css)} KB  (${CSS.length} arquivos)`);
console.log(`js/site.min.js    ${kb(js)} KB  (${JS.length} arquivos)`);
