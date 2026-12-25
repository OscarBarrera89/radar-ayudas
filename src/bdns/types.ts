import type { TopicId } from '../aids/types.ts';

/** One row of the BDNS search results. */
export interface GrantSummary {
  numeroConvocatoria: string;
  descripcion: string;
  nivel1: string;
  nivel2: string;
}

interface Described {
  descripcion: string;
}

/** The fields we use from one BDNS grant. The API returns more. */
export interface BdnsGrant {
  codigoBDNS: string;
  descripcion: string;
  organo: { nivel1: string; nivel2: string; nivel3: string | null };
  fechaRecepcion: string;
  tipoConvocatoria: string;
  presupuestoTotal: number | null;
  tiposBeneficiarios: Described[];
  regiones: Described[];
  sectores: Described[];
  descripcionFinalidad: string | null;
  descripcionBasesReguladoras: string | null;
  urlBasesReguladoras: string | null;
  sedeElectronica: string | null;
  fechaInicioSolicitud: string | null;
  fechaFinSolicitud: string | null;
  textInicio: string | null;
  textFin: string | null;
  documentos: { id: number; descripcion: string; nombreFic: string }[];
}

/** What we save in data/grants.json. */
export interface GrantsFile {
  source: string;
  downloadedAt: string;
  grants: (BdnsGrant & { topic: TopicId })[];
}
