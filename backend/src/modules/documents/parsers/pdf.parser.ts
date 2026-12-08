import pdfParse from 'pdf-parse';
import { PageSegment } from '../../../ai/chunking/chunking.service';
import { DocumentParser, ParsedDocument } from './parser.types';

/**
 * Extracts text from PDF files while tracking per-page boundaries
 * so downstream RAG citations can reference exact page numbers.
 */
export const pdfParser: DocumentParser = {
  async parse(buffer: Buffer): Promise<ParsedDocument> {
    const pages: PageSegment[] = [];
    let currentPage = 0;

    const data = await pdfParse(buffer, {
      pagerender: async (pageData) => {
        currentPage += 1;
        const textContent = await pageData.getTextContent();
        const strings = textContent.items.map((item: { str?: string }) => item.str ?? '');
        const pageText = strings.join(' ').replace(/\s+/g, ' ').trim();
        pages.push({
          pageNumber: currentPage,
          text: pageText,
          metadata: { sourceType: 'pdf', page: currentPage },
        });
        return pageText;
      },
    });

    // Fallback if pagerender produced no segments
    if (pages.length === 0 && data.text.trim()) {
      pages.push({
        pageNumber: 1,
        text: data.text.trim(),
        metadata: { sourceType: 'pdf', page: 1 },
      });
    }

    return {
      pages,
      pageCount: data.numpages || pages.length || 1,
      metadata: {
        format: 'pdf',
        info: data.info ?? {},
      },
    };
  },
};
