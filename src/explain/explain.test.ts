import assert from 'node:assert/strict';
import { test } from 'node:test';
import type Anthropic from '@anthropic-ai/sdk';
import type { BdnsGrant } from '../bdns/types.ts';
import { costInDollars } from './cost.ts';
import { missingQuotes, type OfficialDocument } from './document.ts';
import { explainGrant } from './explain.ts';
import { canBeShown, toAid, type ExplainedGrant } from './explained.ts';
import type { Explanation } from './schema.ts';

const grant = {
  codigoBDNS: '123456',
  topic: 'vivienda' as const,
  descripcion: 'Línea 2',
  organo: { nivel1: 'AUTONOMICA', nivel2: 'ANDALUCÍA', nivel3: null },
  tiposBeneficiarios: [],
  fechaInicioSolicitud: null,
  fechaFinSolicitud: '2027-02-05',
  documentos: [{ id: 9, descripcion: '', nombreFic: '' }],
} as unknown as BdnsGrant & { topic: 'vivienda' };

const explanation: Explanation = {
  audience: 'people',
  title: 'Ayuda al alquiler',
  gives: null,
  givesNote: null,
  requirements: ['Vivir en Andalucía.'],
  how: null,
  opens: '2027-01-25',
  closes: '2027-12-31',
  deadlineNote: null,
  quotes: ['500 euros mensuales'],
};
const text: OfficialDocument = { kind: 'text', text: 'La ayuda será de 500\n euros men-\nsuales como máximo.' };
const scan: OfficialDocument = { kind: 'pdf', data: '', pages: 3 };

function fakeClient(response: object) {
  const requests: Anthropic.Beta.MessageCreateParams[] = [];
  const parse = async (request: Anthropic.Beta.MessageCreateParams) => {
    requests.push(request);
    return response;
  };
  return { requests, client: { beta: { messages: { parse } } } as unknown as Anthropic };
}

test('finds quotes despite the line breaks of the PDF', () => {
  assert.deepEqual(missingQuotes(['500 euros mensuales'], [text]), []);
});

test('reports invented and empty quotes, and says when it cannot check', () => {
  assert.deepEqual(missingQuotes(['900 euros mensuales', '...'], [text]), ['900 euros mensuales', '...']);
  assert.equal(missingQuotes(['900 euros mensuales'], [text, scan]), null);
});

test('sends every document, caches the last one and returns the answer', async () => {
  const { client, requests } = fakeClient({ stop_reason: 'end_turn', parsed_output: explanation, usage: {} });
  const result = await explainGrant(client, grant, [text, scan]);
  assert.equal(result.explanation.title, 'Ayuda al alquiler');
  const content = requests[0]!.messages[0]!.content as Anthropic.Beta.BetaContentBlockParam[];
  assert.deepEqual(content.map((block) => block.type), ['document', 'document', 'text']);
  assert.deepEqual(content.map((block) => 'cache_control' in block), [false, true, false]);
});

test('rejects refusals and cut-off answers', async () => {
  for (const stop_reason of ['refusal', 'max_tokens', 'schema_enforcement_failed']) {
    const { client } = fakeClient({ stop_reason, parsed_output: explanation, usage: {} });
    await assert.rejects(explainGrant(client, grant, [text]), new RegExp(stop_reason));
  }
});

test('the dates of the database win over the ones from Claude', () => {
  const aid = toAid(grant, explanation, '2026-12-25');
  assert.equal(aid.closes, '2027-02-05');
  assert.equal(aid.opens, '2027-01-25');
  assert.match(aid.gives, /no dice/);
});

test('shows only aids that a person can apply for and whose quotes are real', () => {
  const entry = (audience: Explanation['audience'], missing: string[] | null) =>
    ({ audience, missingQuotes: missing }) as ExplainedGrant;
  assert.equal(canBeShown(entry('people', [])), true);
  assert.equal(canBeShown(entry('people', ['invented'])), false);
  assert.equal(canBeShown(entry('people', null)), false);
  assert.equal(canBeShown(entry('named_recipient', [])), false);
});

test('works out the cost', () => {
  const usage = { input_tokens: 1000, output_tokens: 1000, cache_creation_input_tokens: 10_000, cache_read_input_tokens: 100_000 };
  assert.equal(costInDollars(usage).toFixed(4), '0.0940');
});
