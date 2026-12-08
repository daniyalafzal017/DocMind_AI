import { DocumentParser, ParsedDocument } from './parser.types';

export const txtParser: DocumentParser = {
  async parse(buffer: Buffer): Promise<ParsedDocument> {
    const text = buffer.toString('utf-8').trim();

    return {
      pages: text
        ? [{ pageNumber: 1, text, metadata: { sourceType: 'txt' } }]
        : [],
      pageCount: 1,
      metadata: {
        format: 'txt',
        encoding: 'utf-8',
      },
    };
  },
};
