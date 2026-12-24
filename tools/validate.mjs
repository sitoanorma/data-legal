#!/usr/bin/env node
/**
 * Controlla file HTML e JSON con la specifica data-legal, senza browser e senza rete.
 *
 *   node tools/validate.mjs pagina.html dichiarazione.json …
 *
 * HTML: esegue tools/inspect.js sul markup del file; gli script della pagina non girano, quindi non vede quello che il banner
 * aggiunge dopo. JSON: sceglie lo schema dal contenuto. Esce con 1 se trova un errore, 0 se trova solo avvisi.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Ajv2020 } from 'ajv/dist/2020.js';
import formats from 'ajv-formats';
import { JSDOM } from 'jsdom';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const INSPECT = read('tools/inspect.js');

const ajv = new Ajv2020({ strict: false, allErrors: true });
(formats.default ?? formats)(ajv);
for (const name of ['cookie-declaration', 'consent-state', 'services', 'policy']) ajv.addSchema(JSON.parse(read(`schema/${name}.schema.json`)), name);

/** Problemi di una pagina: [{ level, code, section, message }]. */
export function inspectHtml(html) {
  const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://example.org/' });
  dom.window.console = { log() {}, warn() {}, error() {}, group() {}, groupEnd() {} };
  try {
    // Copia: gli oggetti nati nella finestra di jsdom hanno un altro prototipo.
    return JSON.parse(JSON.stringify(dom.window.eval(INSPECT)));
  } finally {
    dom.window.close();
  }
}

/** Lo schema adatto a un documento, dal suo contenuto; null se non è un documento dello standard. */
export function schemaFor(d) {
  if (!d || typeof d !== 'object') return null;
  if (d.controller || d.purposes) return 'policy';
  if (d.categories) return 'consent-state';
  if (Array.isArray(d.services)) return d.services.some((s) => s?.hosts || s?.cookies?.some?.((c) => 'days' in c)) ? 'services' : 'cookie-declaration';
  return null;
}

export function validateJson(data, schema = schemaFor(data)) {
  if (!schema) return { schema: null, errors: ['Documento non riconosciuto: mancano services, categories o controller.'] };
  const validate = ajv.getSchema(schema);
  return { schema, errors: validate(data) ? [] : validate.errors.map((e) => `${e.instancePath || '/'} ${e.message}`) };
}

function main(files) {
  if (!files.length) {
    console.error('Uso: node tools/validate.mjs <file.html|file.json> …');
    return 2;
  }
  let failed = false;
  for (const file of files) {
    let lines;
    try {
      const text = readFileSync(file, 'utf8');
      if (/\.json$/i.test(file)) {
        const r = validateJson(JSON.parse(text));
        lines = r.errors.map((m) => `errore  ${m}`);
        if (r.schema) lines.unshift(`schema  ${r.schema}`);
        if (r.errors.length) failed = true;
      } else {
        const { issues } = inspectHtml(text);
        lines = issues.map((i) => `${i.level === 'error' ? 'errore ' : 'avviso '} ${i.code}: ${i.message} (sezione ${i.section})`);
        if (issues.some((i) => i.level === 'error')) failed = true;
      }
    } catch (e) {
      lines = [`errore  ${e.message}`];
      failed = true;
    }
    console.log(`${file}\n${lines.map((l) => `  ${l}`).join('\n') || '  nessun problema'}`);
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
