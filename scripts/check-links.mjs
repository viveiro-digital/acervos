#!/usr/bin/env node
// Verifica se o link `collection` de cada acervo está no ar e grava o resultado
// em `link_status` e `checked_at`. A página do acervo mostra essa data.
//
//   pnpm links            verifica todos
//   pnpm links <id>...    verifica só os indicados
//
// Conta como fora do ar: sem resposta, 404, 410 ou erro 5xx em duas tentativas.
// Respostas 401, 403 e 429 contam como no ar: o servidor respondeu, mas barra robôs.
// Certificado vencido conta como fora do ar: o navegador mostra um alerta de segurança.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { YAML } from './_yaml.mjs';

const DIR = 'src/content/archives';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36';
const today = new Date().toISOString().slice(0, 10);
const ids = process.argv.slice(2);
const targets = ids.length ? ids : readdirSync(DIR).filter((f) => f.endsWith('.yaml')).map((f) => f.replace(/\.yaml$/, ''));

async function probe(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(20_000) });
      await res.body?.cancel();
      if (res.status === 404 || res.status === 410) return { up: false, why: String(res.status) };
      if (res.status < 500) return { up: true, why: String(res.status) };
      if (attempt === 1) return { up: false, why: String(res.status) };
    } catch (e) {
      const code = e.cause?.code ?? e.name;
      // Certificado sem a cadeia intermediária: o Node recusa, mas navegadores completam a cadeia e abrem.
      if (code === 'UNABLE_TO_VERIFY_LEAF_SIGNATURE') return { up: true, why: code };
      if (attempt === 1) return { up: false, why: code };
    }
    await new Promise((r) => setTimeout(r, 3000));
  }
}

let down = 0;
const queue = [...targets];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let id; (id = queue.shift()); ) {
      const file = `${DIR}/${id}.yaml`;
      const doc = YAML.parseDocument(readFileSync(file, 'utf8'));
      const { up, why } = await probe(doc.get('collection'));
      doc.set('link_status', up ? 'no-ar' : 'fora-do-ar');
      // Entre aspas, senão o YAML lê a data como Date e o schema recusa.
      const date = doc.createNode(today);
      date.type = 'QUOTE_DOUBLE';
      doc.set('checked_at', date);
      writeFileSync(file, doc.toString({ lineWidth: 0 }));
      if (!up) down++;
      console.log(`${up ? 'no ar   ' : 'FORA    '} ${id}  (${why})`);
    }
  }),
);
console.log(`\n${targets.length - down} no ar, ${down} fora do ar.`);
process.exit(down ? 1 : 0);
