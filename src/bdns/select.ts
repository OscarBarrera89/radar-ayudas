import type { BdnsGrant } from './types.ts';

/**
 * Nominative grants already have a named recipient, so nobody else can apply.
 * BDNS has no field for this. The title is the only hint, so this misses some.
 */
export function isNominative(title: string): boolean {
  return /\bnom(inativ[ao]s?)?\b/i.test(title) || /^\s*convenio\b/i.test(title);
}

/** Titles that mention freelancers, new businesses or shops go first. */
export function mentionsSmallBusiness(title: string): boolean {
  return /aut[oó]nom[oa]s\b|trab\.\s?aut|emprend|pyme|comercio|contrataci[oó]n/i.test(title);
}

/** True if the application period has not ended. Dates are YYYY-MM-DD. */
export function isOpenOrUpcoming(grant: BdnsGrant, today: string): boolean {
  return grant.fechaFinSolicitud !== null && grant.fechaFinSolicitud >= today;
}

/** National grants can be limited to one region, such as Ceuta. */
export function coversAndalusia(grant: BdnsGrant): boolean {
  return grant.regiones.some(({ descripcion }) => /^ES(61\d?)? - /.test(descripcion));
}

/** The same grant is often registered several times, with the title repeated or extended. */
export function removeRepeated<T extends { descripcion: string }>(grants: T[]): T[] {
  const kept: T[] = [];
  for (const grant of grants) {
    const title = normalize(grant.descripcion);
    const repeated = kept.some((other) => {
      const otherTitle = normalize(other.descripcion);
      return title.startsWith(otherTitle) || otherTitle.startsWith(title);
    });
    if (!repeated) kept.push(grant);
  }
  return kept;
}

function normalize(title: string): string {
  return title.toLowerCase().replace(/\s+/g, ' ').trim();
}
