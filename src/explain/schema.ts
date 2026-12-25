import { z } from 'zod';

const date = z.iso.date().nullable();

/** What Claude must return for each grant. The descriptions are part of the instructions. */
export const ExplanationSchema = z.object({
  audience: z
    .enum(['people', 'businesses', 'organisations', 'named_recipient'])
    .describe(
      'Who can apply: people (individuals or families), businesses (including freelancers), organisations (non-profits, universities, town halls, schools), or named_recipient if the money already has an owner and nobody else can apply.',
    ),
  title: z.string().describe('Plain name of the aid, up to 90 characters.'),
  gives: z
    .string()
    .nullable()
    .describe('What each applicant gets, up to 60 characters, such as "Hasta 500 € al mes". Null if not stated.'),
  givesNote: z.string().nullable().describe('One or two sentences with the exceptions, or null.'),
  requirements: z.array(z.string()).describe('Between 1 and 6 main requirements, one short sentence each.'),
  how: z.string().nullable().describe('How and where to apply, in one or two sentences. Null if not stated.'),
  opens: date.describe('First day to apply, only if the document gives a calendar date.'),
  closes: date.describe('Last day to apply, only if the document gives a calendar date.'),
  deadlineNote: z
    .string()
    .nullable()
    .describe('Any condition on the deadline, or the deadline in words when there is no calendar date.'),
  quotes: z
    .array(z.string())
    .describe(
      'Between 1 and 5 short passages copied word for word from the document, in its order, that support the amount, the dates and the main requirements.',
    ),
});

export type Explanation = z.infer<typeof ExplanationSchema>;
