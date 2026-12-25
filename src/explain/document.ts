import { extractText, getDocumentProxy } from 'unpdf';

/** An official document, as text when the PDF has it and as a PDF when it is a scan. */
export type OfficialDocument =
  | { kind: 'text'; text: string }
  | { kind: 'pdf'; data: string; pages: number };

/** Below this, the PDF is a scan and the text is only page numbers or stamps. */
const MIN_CHARS_PER_PAGE = 200;

export async function readDocument(pdf: Uint8Array): Promise<OfficialDocument> {
  const data = Buffer.from(pdf).toString('base64'); // before reading: the reader empties the array
  const { totalPages, text } = await extractText(
    await getDocumentProxy(pdf, { verbosity: 0 }), // 0 hides font warnings
    { mergePages: true },
  );
  return text.length >= totalPages * MIN_CHARS_PER_PAGE
    ? { kind: 'text', text }
    : { kind: 'pdf', data, pages: totalPages };
}

/** Passages that are not in the documents word for word. Null if a scan stops us from checking. */
export function missingQuotes(quotes: string[], documents: OfficialDocument[]): string[] | null {
  const text = squash(documents.map((d) => (d.kind === 'text' ? d.text : '')).join('\n'));
  const missing = quotes.filter((quote) => !squash(quote) || !text.includes(squash(quote)));
  return missing.length > 0 && documents.some((d) => d.kind === 'pdf') ? null : missing;
}

/** PDFs break lines and words anywhere, so we compare only letters and digits. */
function squash(text: string): string {
  return text
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}
