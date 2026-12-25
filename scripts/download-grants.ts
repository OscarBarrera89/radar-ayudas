/** Downloads 20 real grants that are open or about to open, and saves them in data/grants.json. */
import { writeFile } from 'node:fs/promises';
import { ANDALUSIA, NATIONAL, SMALL_BUSINESS, getGrant, searchGrants } from '../src/bdns/client.ts';
import {
  coversAndalusia,
  isNominative,
  isOpenOrUpcoming,
  mentionsSmallBusiness,
  removeRepeated,
} from '../src/bdns/select.ts';
import type { BdnsGrant, GrantsFile } from '../src/bdns/types.ts';

/** How far back we look. A longer period finds more grants, but needs many more requests. */
const DAYS_BACK = 90;

const now = new Date();
const today = isoDay(now);

function isoDay(date: Date): string {
  return date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Madrid' });
}

/** BDNS expects DD/MM/YYYY. */
function bdnsDay(date: Date): string {
  return isoDay(date).split('-').reverse().join('/');
}

async function collect(
  filters: Record<string, string>,
  wanted: number,
  already: BdnsGrant[] = [],
): Promise<BdnsGrant[]> {
  const found = await searchGrants({
    pageSize: '1000',
    tiposBeneficiario: SMALL_BUSINESS,
    fechaDesde: bdnsDay(new Date(now.getTime() - DAYS_BACK * 86_400_000)),
    fechaHasta: bdnsDay(now),
    ...filters,
  });
  const candidates = removeRepeated([
    ...already,
    ...found.filter((g) => !isNominative(g.descripcion)),
  ]).filter((g) => 'numeroConvocatoria' in g);
  const ordered = [
    ...candidates.filter((g) => mentionsSmallBusiness(g.descripcion)),
    ...candidates.filter((g) => !mentionsSmallBusiness(g.descripcion)),
  ];

  const grants: BdnsGrant[] = [];
  for (const { numeroConvocatoria } of ordered) {
    if (grants.length === wanted) break;
    const grant = await getGrant(numeroConvocatoria);
    if (isOpenOrUpcoming(grant, today) && coversAndalusia(grant)) grants.push(grant);
  }
  return grants;
}

const andalusia = await collect({ regiones: ANDALUSIA }, 14);
const national = await collect({ tipoAdministracion: NATIONAL }, 6, andalusia);

const file: GrantsFile = {
  source: 'Origen de los datos: Intervención General de la Administración del Estado (BDNS)',
  downloadedAt: now.toISOString(),
  grants: [...andalusia, ...national],
};
await writeFile(new URL('../data/grants.json', import.meta.url), JSON.stringify(file, null, 2) + '\n');
console.log(`Saved ${file.grants.length} grants in data/grants.json`);
