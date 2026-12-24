/** Ogni pagina di test/pagine dice nella prima riga quali codici deve dare tools/inspect.js, e solo quelli. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { inspectHtml } from '../tools/validate.mjs';

const root = new URL('./pagine/', import.meta.url);
for (const kind of ['valide', 'non-valide']) {
  for (const f of readdirSync(new URL(`${kind}/`, root))) {
    test(`${kind}/${f}`, () => {
      const html = readFileSync(new URL(`${kind}/${f}`, root), 'utf8');
      const m = /^<!-- atteso: (.+?) -->/.exec(html);
      assert.ok(m, 'manca la riga «atteso»');
      const expected = m[1] === 'nessun problema' ? [] : m[1].split(' ');
      const { issues } = inspectHtml(html);
      assert.deepEqual([...new Set(issues.map((i) => i.code))].sort(), [...expected].sort());
      if (kind === 'valide') assert.deepEqual(issues.filter((i) => i.level === 'error'), []);
    });
  }
}

for (const f of ['minimo', 'completo', 'banner-scritto-a-mano']) {
  test(`examples/${f}.html`, () => assert.deepEqual(inspectHtml(readFileSync(new URL(`../examples/${f}.html`, import.meta.url), 'utf8')).issues, []));
}
