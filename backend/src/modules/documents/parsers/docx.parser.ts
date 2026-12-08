import mammoth from 'mammoth';
import { DocumentParser, ParsedDocument } from './parser.types';

export const docxParser: DocumentParser = {
  async parse(buffer: Buffer): Promise<ParsedDocument> {
    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();

    return {
      pages: text
        ? [{ pageNumber: 1, text, metadata: { sourceType: 'docx' } }]
        : [],
      pageCount: 1,
      metadata: {
        format: 'docx',
        warningsCount: result.messages.length,
      },
    };
  },
};
