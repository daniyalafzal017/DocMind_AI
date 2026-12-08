import pdfParse from 'pdf-parse';
import { PageSegment } from '../../../ai/chunking/chunking.service';
import { env } from '../../../config/env';
import { logger } from '../../../utils/logger';
import { doclingOcr } from './docling.ocr';
import { DocumentParser, ParsedDocument } from './parser.types';

/**
 * Extracts text from PDF files while tracking per-page boundaries.
 * Automatically invokes Docling OCR when DOCLING_OCR_MODE=always or when
 * a scanned PDF yields little/no embedded text in auto mode.
 */
export const pdfParser: DocumentParser = {
  async parse(buffer: Buffer, fileName: string): Promise<ParsedDocument> {
    if (env.OCR_PROVIDER === 'docling' && env.DOCLING_OCR_MODE === 'always') {
      return doclingOcr.extract(buffer, fileName);
    }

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

    if (pages.length === 0 && data.text.trim()) {
      pages.push({
        pageNumber: 1,
        text: data.text.trim(),
        metadata: { sourceType: 'pdf', page: 1 },
      });
    }

    const totalChars = pages.reduce((sum, p) => sum + p.text.length, 0);
    const pageCount = data.numpages || pages.length || 1;
    const avgCharsPerPage = totalChars / pageCount;

    // Auto-fallback to Docling OCR if PDF appears to be scanned/image-only
    if (
      env.OCR_PROVIDER === 'docling' &&
      env.DOCLING_OCR_MODE === 'auto' &&
      avgCharsPerPage < 40
    ) {
      logger.info('Sparse PDF text detected; running Docling OCR', {
        fileName,
        avgCharsPerPage,
      });
      return doclingOcr.extract(buffer, fileName);
    }

    return {
      pages,
      pageCount,
      metadata: {
        format: 'pdf',
        info: data.info ?? {},
      },
    };
  },
};
