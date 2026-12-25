import type { OfficialDocument } from './document.ts';

/** US dollars per million tokens for claude-opus-5-6, checked on 2026-12-25. */
const PRICE = { input: 4, cacheWrite: 5, cacheRead: 0.2, output: 20 };

/** Rough sizes, only to give an idea before spending. The real cost comes from the API. */
const CHARS_PER_TOKEN = 2.5;
const TOKENS_PER_SCANNED_PAGE = 2_500;
const TOKENS_PER_ANSWER = 2_500;

interface Usage {
  input_tokens: number;
  output_tokens: number;
  cache_creation_input_tokens: number | null;
  cache_read_input_tokens: number | null;
}

export function costInDollars(usage: Usage): number {
  return (
    (usage.input_tokens * PRICE.input +
      (usage.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
      (usage.cache_read_input_tokens ?? 0) * PRICE.cacheRead +
      usage.output_tokens * PRICE.output) /
    1_000_000
  );
}

export function estimateInDollars(documents: OfficialDocument[], alreadyCached: boolean): number {
  const tokens = documents.reduce(
    (total, d) =>
      total +
      (d.kind === 'text' ? d.text.length / CHARS_PER_TOKEN : d.pages * TOKENS_PER_SCANNED_PAGE),
    0,
  );
  return costInDollars({
    input_tokens: 0,
    output_tokens: TOKENS_PER_ANSWER,
    cache_creation_input_tokens: alreadyCached ? 0 : tokens,
    cache_read_input_tokens: alreadyCached ? tokens : 0,
  });
}
