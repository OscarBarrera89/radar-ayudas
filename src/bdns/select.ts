import type { BdnsGrant, GrantSummary } from './types.ts';

/**
 * Nominative grants already have a named recipient, so nobody else can apply.
 * BDNS has no field for this. The title is the only hint, so this misses some.
 */
export function isNominative(title: string): boolean {
  return (
    /\bnom(inativ[ao]s?)?\b/i.test(title) ||
    /^\s*convenio\b/i.test(title) ||
    /resoluci[oó]n de concesi[oó]n|concesi[oó]n directa de una subvenci[oó]n a|\bse conceden? (la|una) subvenci[oó]n/i.test(title)
  );
}

/** Titles that mention freelancers, new businesses or shops go first. */
export function mentionsSmallBusiness(title: string): boolean {
  return /aut[oó]nom[oa]s\b|trab\.\s?aut|emprend|pyme|comercio|contrataci[oó]n/i.test(title);
}

/** How long we keep a grant whose deadline is only described in words, such as "one month". */
const DAYS_WITHOUT_DATE = 45;

/** True if the application period has not ended, or may not have. Dates are YYYY-MM-DD. */
export function mayBeAvailable(grant: BdnsGrant, today: string): boolean {
  if (grant.fechaFinSolicitud) return grant.fechaFinSolicitud >= today;
  if (!grant.textFin) return false;
  const age = Date.parse(today) - Date.parse(grant.fechaRecepcion);
  return age <= DAYS_WITHOUT_DATE * 86_400_000;
}

/** Town halls only help their own residents, so we keep Alcalá and the province. */
export function isNearAlcala({ nivel1, nivel2 }: Pick<GrantSummary, 'nivel1' | 'nivel2'>): boolean {
  if (nivel1 === 'ESTADO') return true;
  if (nivel1 === 'AUTONOMICA') return /andaluc[ií]a/i.test(nivel2);
  return /alcal[aá] de guada[ií]ra|(diputaci[oó]n|c[aá]mara).*sevilla/i.test(nivel2);
}

/** Covers Alcalá: the whole country, Andalusia or the province of Seville. */
export function coversAlcala(grant: BdnsGrant): boolean {
  return grant.regiones.some(({ descripcion }) => /^ES(61|618)? - /.test(descripcion));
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
