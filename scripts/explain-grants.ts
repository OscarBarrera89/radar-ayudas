/**
 * Asks Claude to explain the downloaded grants, and saves the answers in data/explained.json.
 *
 *   npm run explain -- --dry-run     what it would do and about how much it costs; spends nothing
 *   npm run explain                  the next 5 grants
 *   npm run explain -- --limit=20 --max-usd=2
 */
import { readFile, writeFile } from 'node:fs/promises';
import { parseArgs } from 'node:util';
import Anthropic from '@anthropic-ai/sdk';
import type { Aid } from '../src/aids/types.ts';
import { downloadDocument } from '../src/bdns/client.ts';
import type { GrantsFile } from '../src/bdns/types.ts';
import { costInDollars, estimateInDollars } from '../src/explain/cost.ts';
import { missingQuotes, readDocument, type OfficialDocument } from '../src/explain/document.ts';
import { MODEL, explainGrant } from '../src/explain/explain.ts';
import { toAid, type ExplainedGrant } from '../src/explain/explained.ts';

const { values } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    limit: { type: 'string', default: '5' },
    'max-usd': { type: 'string', default: '1' },
  },
});
const limit = Number(values.limit);
const maxUsd = Number(values['max-usd']);
if (!(limit > 0) || !(maxUsd > 0)) throw new Error('--limit and --max-usd must be positive numbers');

const data = (name: string) => new URL(`../data/${name}`, import.meta.url);
const readJson = async <T>(name: string) => JSON.parse(await readFile(data(name), 'utf8')) as T;

const { grants } = await readJson<GrantsFile>('grants.json');
const byHand = new Set((await readJson<Aid[]>('aids.json')).map((aid) => aid.bdnsId));
const explained = await readJson<ExplainedGrant[]>('explained.json');
const done = new Set(explained.map((e) => e.bdnsId));
const pending = grants
  .filter((g) => g.documentos.length > 0 && !byHand.has(g.codigoBDNS) && !done.has(g.codigoBDNS))
  .slice(0, limit);

const dollars = (amount: number) => `$${amount.toFixed(3)}`;
const today = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
const client = values['dry-run'] ? null : new Anthropic();
let previous = '';
let total = 0;

for (const grant of pending) {
  const documents: OfficialDocument[] = [];
  for (const { id } of grant.documentos) documents.push(await readDocument(await downloadDocument(id)));

  // Grants of one programme come together and share the document, so the next ones use the cache.
  const contents = JSON.stringify(documents);
  const estimate = estimateInDollars(documents, contents === previous);
  previous = contents;
  if (total + estimate > maxUsd) {
    console.log(`Stopped: the next one could pass the limit of ${dollars(maxUsd)}`);
    break;
  }
  if (!client) {
    total += estimate;
    console.log(`${grant.codigoBDNS} about ${dollars(estimate)} ${grant.descripcion.slice(0, 70)}`);
    continue;
  }

  try {
    const { explanation, usage } = await explainGrant(client, grant, documents);
    const costUsd = costInDollars(usage);
    total += costUsd;
    const missing = missingQuotes(explanation.quotes, documents);
    explained.push({
      bdnsId: grant.codigoBDNS,
      audience: explanation.audience,
      aid: toAid(grant, explanation, today),
      quotes: explanation.quotes,
      missingQuotes: missing,
      model: MODEL,
      costUsd,
    });
    await writeFile(data('explained.json'), JSON.stringify(explained, null, 2) + '\n');
    const check = missing === null ? 'cannot check quotes' : `${missing.length} quotes not found`;
    console.log(`${grant.codigoBDNS} ${dollars(costUsd)} ${explanation.audience}, ${check}: ${explanation.title}`);
  } catch (error) {
    // Without a valid key or credit every other grant would fail too.
    if (
      error instanceof Anthropic.AuthenticationError ||
      error instanceof Anthropic.PermissionDeniedError ||
      error instanceof Anthropic.BadRequestError
    ) {
      console.error(`Claude rejected the request, so I stopped: ${error.message}`);
      process.exitCode = 1;
      break;
    }
    console.error(`${grant.codigoBDNS} skipped: ${error instanceof Error ? error.message : error}`);
  }
}
console.log(`${client ? 'Spent' : 'Would spend about'} ${dollars(total)}`);
