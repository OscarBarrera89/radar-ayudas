import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { statusOn } from './status.ts';
import { TOPICS, type Aid } from './types.ts';

const today = '2026-12-25';

test('works out the status from the dates', () => {
  assert.equal(statusOn(today, '', '2026-12-31', false), 'open');
  assert.equal(statusOn(today, '', today, false), 'open');
  assert.equal(statusOn(today, '2027-05-03', '2027-06-30', false), 'upcoming');
  assert.equal(statusOn(today, '', '2026-07-31', false), 'closed');
  assert.equal(statusOn(today, '', '', true), 'always');
});

test('without dates it never claims to be open', () => {
  assert.equal(statusOn(today, '', '', false), 'unknown');
});

test('every aid has a known topic, an official source and valid dates', async () => {
  const path = new URL('../../data/aids.json', import.meta.url);
  const aids = JSON.parse(await readFile(path, 'utf8')) as Aid[];
  const topics = new Set<string>(TOPICS.map((t) => t.id));
  const official = /^https:\/\/([\w-]+\.)*(juntadeandalucia|vivealcaladeguadaira|infosubvenciones)\.es\//;
  for (const aid of aids) {
    assert.ok(aid.topics.length > 0 && aid.topics.every((t) => topics.has(t)), aid.id);
    assert.ok(aid.sources.length > 0 && aid.sources.every((s) => official.test(s.url)), aid.id);
    for (const date of [aid.opens, aid.closes, aid.checkedAt]) {
      if (date) assert.match(date, /^\d{4}-\d{2}-\d{2}$/, aid.id);
    }
  }
  assert.equal(new Set(aids.map((a) => a.id)).size, aids.length);
});
