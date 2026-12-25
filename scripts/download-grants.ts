/** Downloads real grants by topic for someone in Alcalá de Guadaíra, into data/grants.json. */
import { writeFile } from 'node:fs/promises';
import type { TopicId } from '../src/aids/types.ts';
import {
  ANDALUSIA,
  EDUCATION,
  HOUSING,
  INDIVIDUALS,
  NATIONAL,
  SMALL_BUSINESS,
  getGrant,
  searchGrants,
} from '../src/bdns/client.ts';
import {
  coversAlcala,
  isNearAlcala,
  isNominative,
  mayBeAvailable,
  mentionsSmallBusiness,
  removeRepeated,
} from '../src/bdns/select.ts';
import type { GrantsFile } from '../src/bdns/types.ts';

/** How far back we look. A longer period finds more grants, but needs many more requests. */
const DAYS_BACK = 90;
/** Most grants we open per topic, to go easy on BDNS. */
const MAX_OPENED = 25;
const MAX_KEPT = 10;

const SEARCHES: { topic: TopicId; filters: Record<string, string> }[] = [
  { topic: 'vivienda', filters: { tiposBeneficiario: INDIVIDUALS, finalidad: HOUSING } },
  { topic: 'estudios', filters: { tiposBeneficiario: INDIVIDUALS, finalidad: EDUCATION } },
  { topic: 'autonomos', filters: { tiposBeneficiario: SMALL_BUSINESS } },
];

const now = new Date();
const today = isoDay(now);

function isoDay(date: Date): string {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
}

/** BDNS expects DD/MM/YYYY. */
function bdnsDay(date: Date): string {
  return isoDay(date).split('-').reverse().join('/');
}

const period = {
  pageSize: '1000',
  fechaDesde: bdnsDay(new Date(now.getTime() - DAYS_BACK * 86_400_000)),
  fechaHasta: bdnsDay(now),
};

const grants: GrantsFile['grants'] = [];
for (const { topic, filters } of SEARCHES) {
  const found = [
    ...(await searchGrants({ ...period, ...filters, regiones: ANDALUSIA })),
    ...(await searchGrants({ ...period, ...filters, tipoAdministracion: NATIONAL })),
  ];
  const candidates = removeRepeated(
    found.filter((g) => isNearAlcala(g) && !isNominative(g.descripcion)),
  );
  // Sorting is stable, so inside each group the newest stay first.
  candidates.sort(
    (a, b) =>
      Number(mentionsSmallBusiness(b.descripcion)) - Number(mentionsSmallBusiness(a.descripcion)),
  );

  let kept = 0;
  for (const { numeroConvocatoria } of candidates.slice(0, MAX_OPENED)) {
    if (kept === MAX_KEPT) break;
    if (grants.some((g) => g.codigoBDNS === numeroConvocatoria)) continue;
    const grant = await getGrant(numeroConvocatoria);
    if (!mayBeAvailable(grant, today) || !coversAlcala(grant)) continue;
    grants.push({ ...grant, topic });
    kept++;
  }
  console.log(`${topic}: ${kept} of ${candidates.length} candidates`);
}

const file: GrantsFile = {
  source: 'Origen de los datos: Intervención General de la Administración del Estado (BDNS)',
  downloadedAt: now.toISOString(),
  grants,
};
await writeFile(new URL('../data/grants.json', import.meta.url), JSON.stringify(file, null, 2) + '\n');
console.log(`Saved ${grants.length} grants in data/grants.json`);
