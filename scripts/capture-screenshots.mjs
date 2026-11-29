#!/usr/bin/env node
// Tira as capturas de tela de uma entrada: a do card (cover) e a da página (screen).
// Abre a página `collection` da entrada, salva em public/screenshots/ e grava
// os campos cover e screen no YAML.
//
//   pnpm screenshots <id> [<id>...]   captura as entradas indicadas
//   pnpm screenshots --missing        captura todas as entradas sem cover
//   pnpm screenshots <id> --url URL   usa outra página do acervo
//
// Entradas com `care` (pessoas retratadas, objetos rituais) são puladas: o card
// fica com o nome, sem imagem. Use --force para capturar mesmo assim, depois
// de conferir que a página não expõe esse material.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { chromium } from '@playwright/test';
import { YAML } from './_yaml.mjs';

const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('astro/package.json'))('sharp');

const DIR = 'src/content/archives';
const OUT = 'public/screenshots';
const args = process.argv.slice(2);
const flag = (name) => args.includes(`--${name}`);
const urlOverride = args.includes('--url') ? args[args.indexOf('--url') + 1] : undefined;
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--url');

const load = (id) => YAML.parseDocument(readFileSync(`${DIR}/${id}.yaml`, 'utf8'));
const targets = flag('missing')
  ? readdirSync(DIR).map((f) => f.replace(/\.yaml$/, '')).filter((id) => !load(id).get('cover'))
  : ids;
if (!targets.length) {
  console.error('Uso: pnpm screenshots <id> [<id>...] | --missing [--force] [--url URL]');
  process.exit(1);
}

const BLOCK_PAGE = /acesso negado|access denied|anubis|just a moment|checking your browser|request cannot be processed|request was blocked|attention required|verificação de segurança|verificación de seguridad|security verification|verify you are human|confirme que é humano/i;
async function isBlocked(page) {
  const text = await page.locator('body').innerText({ timeout: 3000 }).catch(() => '');
  return text.length < 2000 && BLOCK_PAGE.test(text);
}

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1280, height: 875 },
  deviceScaleFactor: 1,
  locale: 'pt-BR',
});
let failed = 0;

for (const id of targets) {
  const doc = load(id);
  if (doc.get('care') && !flag('force')) {
    console.log(`pulada  ${id}: tem nota de cuidado (use --force depois de conferir a página)`);
    continue;
  }
  const page = await context.newPage();
  const url = urlOverride ?? doc.get('collection');
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45_000 }).catch(() =>
      page.goto(url, { waitUntil: 'load', timeout: 45_000 }),
    );
    // Páginas anti-robô (Anubis, Cloudflare, WAF) às vezes liberam depois de alguns segundos.
    for (let i = 0; i < 10 && (await isBlocked(page)); i++) await page.waitForTimeout(2000);
    if (await isBlocked(page)) throw new Error('a fonte mostrou uma página de bloqueio anti-robô; nada foi salvo');
    await page.waitForTimeout(1500);
    // Fecha banners de cookies comuns, sejam botões ou links.
    // Prefere recusar; se não houver opção de recusa, aceita para tirar o banner da imagem.
    const choices = [
      /(rejeitar|recusar|rechazar|reject|decline)( todos| todas| all)?( (os )?cookies)?\s*$/i,
      /(aceitar|aceptar|acepto|accept|entendi|entendido|ok)( todos| todas| all)?( (os )?cookies)?\s*$/i,
    ];
    dismiss: for (const name of choices) {
      for (const role of ['button', 'link', 'text']) {
        const matches = role === 'text' ? page.getByText(name) : page.getByRole(role, { name });
        for (const target of await matches.all()) {
          if (await target.isVisible().catch(() => false)) {
            await target.click({ timeout: 2000 }).catch(() => {});
            break dismiss;
          }
        }
      }
    }
    // Fecha pop-ups (pedido de doação, newsletter): Esc e, se sobrar, um botão de fechar visível.
    // Alguns aparecem segundos depois de a página carregar.
    await page.waitForTimeout(3000);
    await page.keyboard.press('Escape').catch(() => {});
    for (const target of await page.locator('[aria-label*="close" i], [aria-label*="fechar" i], [aria-label*="cerrar" i], :text-is("×"), :text-is("✕"), .close, .modal-close, .popup-close').all()) {
      if (await target.isVisible().catch(() => false)) {
        await target.click({ timeout: 2000 }).catch(() => {});
        break;
      }
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(500);
    const shot = await page.screenshot({ type: 'png' });

    const detail = `${id}-detail.jpg`;
    await sharp(shot).jpeg({ quality: 78, mozjpeg: true }).toFile(`${OUT}/${detail}`);
    const cover = `${id}.jpg`;
    await sharp(shot)
      .extract({ left: 0, top: 0, width: 1280, height: 868 })
      .resize(980, 665)
      .jpeg({ quality: 76, mozjpeg: true })
      .toFile(`${OUT}/${cover}`);

    doc.set('cover', { file: cover, page: url, width: 980, height: 665 });
    doc.set('screen', { file: detail, page: url, width: 1280, height: 875 });
    writeFileSync(`${DIR}/${id}.yaml`, doc.toString({ lineWidth: 0 }));
    console.log(`ok      ${id}  ${url}`);
  } catch (e) {
    failed++;
    console.error(`falhou  ${id}: ${e.message.split('\n')[0]}`);
  } finally {
    await page.close();
  }
}

await browser.close();
console.log('\nConfira as imagens em public/screenshots/ antes de publicar.');
process.exit(failed ? 1 : 0);
