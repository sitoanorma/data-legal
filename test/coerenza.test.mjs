/** Specifica italiana e inglese, vocabolario, schemi, strumento e README devono dire la stessa cosa. */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { inspectHtml, validateJson } from '../tools/validate.mjs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const vocab = JSON.parse(read('vocabulary.json'));
const it = read('SPEC.md');
const en = read('SPEC.en.md');
const specs = { 'SPEC.md': it, 'SPEC.en.md': en };

const sections = (s) =>
  s
    .split(/^## (?=\d+\. )/m)
    .slice(1)
    .map((x) => ({ n: Number(/^\d+/.exec(x)[0]), title: x.split('\n')[0], body: x }));
const firstCells = (s) => [...s.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
const fences = (s) => [...s.matchAll(/^```(\w+)\n([\s\S]*?)^```/gm)].map((m) => ({ lang: m[1], code: m[2] }));

test('italiano e inglese hanno le stesse sezioni, tabelle, esempi e link', () => {
  const a = sections(it);
  const b = sections(en);
  assert.deepEqual(a.map((x) => x.n), b.map((x) => x.n));
  assert.deepEqual(a.map((x) => x.n), a.map((_, i) => i + 1));
  for (let i = 0; i < a.length; i++) {
    const where = `sezione ${a[i].n}`;
    const count = (s, re) => (s.match(re) ?? []).length;
    assert.deepEqual(firstCells(a[i].body), firstCells(b[i].body), where);
    assert.equal(count(a[i].body, /^\|/gm), count(b[i].body, /^\|/gm), `${where}: righe di tabella`);
    assert.equal(count(a[i].body, /^\s*- /gm), count(b[i].body, /^\s*- /gm), `${where}: voci di elenco`);
    assert.deepEqual(fences(a[i].body).map((f) => f.lang), fences(b[i].body).map((f) => f.lang), `${where}: esempi`);
    // Le parole normative si contano senza distinguere la forma negativa.
    const must = (s, re) => count(s, re);
    assert.equal(must(a[i].body, /\b(DEVE|DEVONO|DEVI)\b/g), must(b[i].body, /\bMUST\b/g), `${where}: DEVE / MUST`);
    assert.equal(must(a[i].body, /\b(DOVREBBE|DOVREBBERO)\b/g), must(b[i].body, /\bSHOULD\b/g), `${where}: DOVREBBE / SHOULD`);
    assert.equal(must(a[i].body, /\b(PUÒ|POSSONO)(?![\wÀ-ÿ])/g), must(b[i].body, /\bMAY\b/g), `${where}: PUÒ / MAY`);
    const urls = (s) => [...s.matchAll(/\]\((https?:[^)]+|[\w./-]+)\)/g)].map((m) => m[1]).sort();
    assert.deepEqual(urls(a[i].body), urls(b[i].body), `${where}: link`);
  }
});

test('stessa data e stessa versione', () => {
  for (const [f, s] of Object.entries(specs)) {
    assert.ok(s.includes(`** ${vocab.v} · **`), f);
    assert.ok(s.includes(`** ${vocab.updated} · **`), f);
  }
});

test('indice e ancore', () => {
  const slug = (h) => h.toLowerCase().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
  for (const [f, s] of Object.entries(specs)) {
    const anchors = new Set([...s.matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1])));
    for (const m of s.matchAll(/\]\(#([^)]+)\)/g)) assert.ok(anchors.has(m[1]), `${f}: #${m[1]}`);
    const index = [...s.matchAll(/^(\d+)\. \[/gm)].map((m) => Number(m[1]));
    assert.deepEqual(index, sections(s).map((x) => x.n), f);
  }
});

test('i valori del vocabolario sono quelli delle tabelle', () => {
  const section = (s, n) => sections(s).find((x) => x.n === n).body;
  for (const [f, s] of Object.entries(specs)) {
    assert.deepEqual(firstCells(section(s, 3)), vocab.attributes['data-legal'].values, `${f}, ruoli`);
    assert.deepEqual(firstCells(section(s, 4)), vocab.attributes['data-legal-action'].values, `${f}, comandi`);
    assert.deepEqual(firstCells(section(s, 5)), vocab.attributes['data-legal-category'].values, `${f}, categorie`);
    assert.deepEqual(firstCells(section(s, 7)), vocab.attributes['data-legal-field'].values, `${f}, campi`);
    for (const a of ['data-legal-form', 'data-legal-consent']) for (const v of vocab.attributes[a].values) assert.ok(section(s, 8).includes(`\`${v}\``), `${f}: ${a}=${v}`);
    for (const name of new Set(s.replace(/\(#[^)]*\)/g, '').match(/data-legal(-[a-z]+)*(?![a-z*-])/g))) assert.ok(name in vocab.attributes, `${f} usa ${name}, che non è nel vocabolario`);
    for (const m of vocab.api.methods) assert.ok(section(s, 10).includes(`legalConsent.${m}(`), `${f}: ${m}`);
  }
});

test('inspect.js conosce lo stesso vocabolario', () => {
  const code = read('tools/inspect.js');
  const embedded = new Function(`return ${/const VOCAB = (\{[\s\S]*?\n  \});/.exec(code)[1]}`)();
  assert.deepEqual(embedded, Object.fromEntries(Object.entries(vocab.attributes).map(([k, a]) => [k, a.values ?? null])));
  const priv = new Function(`return ${/const PRIVATE_OK = (\[.*?\]);/.exec(code)[1]}`)();
  assert.deepEqual(priv, Object.entries(vocab.attributes).filter(([, a]) => a.privateValues).map(([k]) => k));
});

test('tools/README.md elenca tutti i codici di inspect.js, con il livello giusto', () => {
  const inCode = [...read('tools/inspect.js').matchAll(/\b(error|warning)\('([a-z-]+)', (\d+)/g)].map((m) => `${m[2]} ${m[1]} ${m[3]}`);
  const inDoc = [...read('tools/README.md').matchAll(/^\| `([a-z-]+)` \| (errore|avviso) \| (\d+) \|/gm)].map((m) => `${m[1]} ${m[2] === 'errore' ? 'error' : 'warning'} ${m[3]}`);
  assert.deepEqual([...new Set(inDoc)].sort(), [...new Set(inCode)].sort());
});

test('gli schemi usano le stesse categorie', () => {
  const cats = vocab.attributes['data-legal-category'].values;
  assert.deepEqual(JSON.parse(read('schema/cookie-declaration.schema.json')).$defs.category.enum, cats);
  assert.deepEqual(JSON.parse(read('schema/consent-state.schema.json')).properties.categories.required, cats);
});

test('gli esempi della specifica e dei README sono validi', () => {
  for (const f of ['SPEC.md', 'SPEC.en.md', 'README.md', 'README.en.md']) {
    for (const { lang, code } of fences(read(f))) {
      if (lang === 'json') assert.deepEqual(validateJson(JSON.parse(code)).errors, [], f);
      if (lang !== 'html') continue;
      const { issues } = inspectHtml(code);
      // Frammenti: è normale che manchino versione e comando di riapertura.
      assert.deepEqual(issues.filter((i) => !['version-missing', 'reopen-missing'].includes(i.code)), [], `${f}\n${code}`);
      const decl = /data-legal="cookie-declaration">([\s\S]*?)<\/script>/.exec(code);
      if (decl) assert.deepEqual(validateJson(JSON.parse(decl[1]), 'cookie-declaration').errors, [], f);
    }
  }
});

test('i link interni portano a file che esistono', () => {
  for (const f of ['SPEC.md', 'SPEC.en.md', 'README.md', 'README.en.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'tools/README.md']) {
    for (const m of read(f).replace(/^```[\s\S]*?^```/gm, '').replace(/`[^`]*`/g, '').matchAll(/(?:\]\(|(?:href|src)=")((?!https?:|#|mailto:)[^)"\s#]+)/g)) {
      assert.ok(existsSync(new URL(m[1], new URL(`../${f}`, import.meta.url))), `${f}: ${m[1]}`);
    }
  }
});
