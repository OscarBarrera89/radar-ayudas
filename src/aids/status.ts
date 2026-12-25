export type Status = 'open' | 'upcoming' | 'always' | 'unknown' | 'closed';

/**
 * Dates are YYYY-MM-DD, or empty when the source gives none.
 * The page runs this same function in the browser, so it must not use anything outside it.
 */
export function statusOn(today: string, opens: string, closes: string, always: boolean): Status {
  if (closes && closes < today) return 'closed';
  if (opens && opens > today) return 'upcoming';
  if (closes) return 'open';
  return always ? 'always' : 'unknown';
}
