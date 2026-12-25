import { setTimeout as sleep } from 'node:timers/promises';
import type { BdnsGrant, GrantSummary } from './types.ts';

const API = 'https://www.infosubvenciones.es/bdnstrans/api';

/** Region ids in BDNS: 63 is Andalusia, 64-71 are its provinces. */
export const ANDALUSIA = '63,64,65,66,67,68,69,70,71';
/** Beneficiary type in BDNS: small businesses and freelancers. */
export const SMALL_BUSINESS = '3';
/** Beneficiary type in BDNS: people without a business. */
export const INDIVIDUALS = '1';
/** Policy areas in BDNS (`finalidad`). */
export const HOUSING = '8';
export const EDUCATION = '10';
/** Administration type in BDNS: national government. */
export const NATIONAL = 'C';

/** BDNS answers 429 when requests come too fast, so we leave a gap between them. */
const GAP_MS = 400;
const MAX_ATTEMPTS = 4;

async function request(url: string, attempt = 1): Promise<Response> {
  await sleep(GAP_MS);
  const response = await fetch(url, { signal: AbortSignal.timeout(40_000) });
  if (response.status === 429 && attempt < MAX_ATTEMPTS) {
    const seconds = Number(response.headers.get('retry-after')) || 5 * attempt;
    await sleep(seconds * 1000);
    return request(url, attempt + 1);
  }
  if (!response.ok) throw new Error(`BDNS answered ${response.status} for ${url}`);
  return response;
}

async function getJson<T>(path: string, params: Record<string, string>): Promise<T> {
  const response = await request(`${API}${path}?${new URLSearchParams({ vpd: 'GE', ...params })}`);
  return (await response.json()) as T;
}

/** Newest first. BDNS ignores unknown parameters silently, so check names twice. */
export async function searchGrants(filters: Record<string, string>): Promise<GrantSummary[]> {
  const page = await getJson<{ content: GrantSummary[] }>('/convocatorias/busqueda', {
    page: '0',
    ...filters,
  });
  return page.content;
}

export function getGrant(id: string): Promise<BdnsGrant> {
  return getJson<BdnsGrant>('/convocatorias', { numConv: id });
}

export async function downloadDocument(documentId: number): Promise<Uint8Array> {
  const response = await request(documentUrl(documentId));
  return new Uint8Array(await response.arrayBuffer());
}

export function grantPageUrl(id: string): string {
  return `https://www.infosubvenciones.es/bdnstrans/GE/es/convocatorias/${id}`;
}

export function documentUrl(documentId: number): string {
  return `${API}/convocatorias/documentos?idDocumento=${documentId}`;
}
