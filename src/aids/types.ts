export const TOPICS = [
  { id: 'vivienda', label: 'Vivienda' },
  { id: 'estudios', label: 'Estudios' },
  { id: 'transporte', label: 'Transporte' },
  { id: 'mayores', label: 'Mayores' },
  { id: 'autonomos', label: 'Autónomos y empresas' },
] as const;

export type TopicId = (typeof TOPICS)[number]['id'];

/** Any public help, not only money: homes, discounts, cards. Texts are in Spanish. */
export interface Aid {
  id: string;
  topics: TopicId[];
  title: string;
  /** What you get, in a few words. */
  gives: string;
  givesNote?: string;
  requirements: string[];
  how: string;
  /** YYYY-MM-DD. Leave both empty and set `always` if there is no deadline. */
  opens?: string;
  closes?: string;
  always?: boolean;
  deadlineNote?: string;
  sources: { name: string; url: string }[];
  checkedAt: string;
  /** Set when the same aid is also in BDNS, so it is not shown twice. */
  bdnsId?: string;
}
