/** I JSON di test/json si chiamano <schema>.<caso>.json. */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { schemaFor, validateJson } from '../tools/validate.mjs';

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'));

for (const kind of ['validi', 'non-validi']) {
  for (const f of readdirSync(new URL(`./json/${kind}/`, import.meta.url))) {
    test(`${kind}/${f}`, () => {
      const data = json(`./json/${kind}/${f}`);
      const schema = f.split('.')[0];
      assert.equal(schemaFor(data), schema);
      const { errors } = validateJson(data, schema);
      if (kind === 'validi') assert.deepEqual(errors, []);
      else assert.notDeepEqual(errors, []);
    });
  }
}

test('services.json: valido, id unici, durate complete', () => {
  const reg = json('../services.json');
  assert.deepEqual(validateJson(reg, 'services').errors, []);
  const ids = reg.services.map((s) => s.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const s of reg.services) for (const c of s.cookies ?? []) assert.equal(typeof c.days, 'number', `${s.id}: ${c.name}`);
});

test("l'esempio di policy è valido per lo schema di prova", () => assert.deepEqual(validateJson(json('../examples/sitoanorma.policy.json'), 'policy').errors, []));
