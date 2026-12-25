import type { Aid, TopicId } from '../aids/types.ts';
import { documentUrl, grantPageUrl } from '../bdns/client.ts';
import type { BdnsGrant } from '../bdns/types.ts';
import type { Explanation } from './schema.ts';

/** One entry of data/explained.json. */
export interface ExplainedGrant {
  bdnsId: string;
  audience: Explanation['audience'];
  aid: Aid;
  /** Copied from the official document, to check the explanation by hand. */
  quotes: string[];
  /** Quotes we could not find in the document. Null if it is a scan and we cannot check. */
  missingQuotes: string[] | null;
  model: string;
  costUsd: number;
}

/** Ids, links and dates come from the database, not from Claude, whenever it has them. */
export function toAid(
  grant: BdnsGrant & { topic: TopicId },
  explanation: Explanation,
  today: string,
): Aid {
  const opens = grant.fechaInicioSolicitud ?? explanation.opens;
  const closes = grant.fechaFinSolicitud ?? explanation.closes;
  return {
    id: `bdns-${grant.codigoBDNS}`,
    topics: [grant.topic],
    title: explanation.title,
    gives: explanation.gives ?? 'El documento no dice cuánto recibe cada persona',
    ...(explanation.givesNote && { givesNote: explanation.givesNote }),
    requirements: explanation.requirements,
    how: explanation.how ?? 'Mira los pasos en la ficha oficial.',
    ...(opens && { opens }),
    ...(closes && { closes }),
    ...(explanation.deadlineNote && { deadlineNote: explanation.deadlineNote }),
    sources: [
      { name: 'Ficha oficial', url: grantPageUrl(grant.codigoBDNS) },
      ...grant.documentos.map((d, index) => ({
        name: index === 0 ? 'Documento oficial (PDF)' : `Documento ${index + 1} (PDF)`,
        url: documentUrl(d.id),
      })),
    ],
    checkedAt: today,
    bdnsId: grant.codigoBDNS,
  };
}

/** Shown as explained only if a person can apply and every quote was found in the document. */
export function canBeShown({ audience, missingQuotes }: ExplainedGrant): boolean {
  return isForPeople(audience) && missingQuotes?.length === 0;
}

export function isForPeople(audience: Explanation['audience']): boolean {
  return audience === 'people' || audience === 'businesses';
}
