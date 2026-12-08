import path from 'path';
import { BadRequestError } from '../../../utils/errors';
import { csvParser } from './csv.parser';
import { doclingOcr } from './docling.ocr';
import { docxParser } from './docx.parser';
import { DocumentParser } from './parser.types';
import { pdfParser } from './pdf.parser';
import { txtParser } from './txt.parser';
import { xlsxParser } from './xlsx.parser';

export const SUPPORTED_MIME_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/csv',
  'application/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'image/png',
  'image/jpeg',
  'image/tiff',
  'image/webp',
]);

export const SUPPORTED_EXTENSIONS = new Set([
  '.pdf',
  '.docx',
  '.txt',
  '.csv',
  '.xlsx',
  '.png',
  '.jpg',
  '.jpeg',
  '.tiff',
  '.webp',
]);

export const parserFactory = {
  isSupported(mimeType: string, originalName: string): boolean {
    const ext = path.extname(originalName).toLowerCase();
    return SUPPORTED_MIME_TYPES.has(mimeType) || SUPPORTED_EXTENSIONS.has(ext);
  },

  getParser(mimeType: string, originalName: string): DocumentParser {
    const ext = path.extname(originalName).toLowerCase();

    if (mimeType === 'application/pdf' || ext === '.pdf') {
      return pdfParser;
    }
    if (
      mimeType ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      ext === '.docx'
    ) {
      return docxParser;
    }
    if (mimeType === 'text/plain' || ext === '.txt') {
      return txtParser;
    }
    if (
      mimeType === 'text/csv' ||
      mimeType === 'application/csv' ||
      ext === '.csv'
    ) {
      return csvParser;
    }
    if (
      mimeType ===
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      mimeType === 'application/vnd.ms-excel' ||
      ext === '.xlsx'
    ) {
      return xlsxParser;
    }
    if (
      mimeType.startsWith('image/') ||
      ['.png', '.jpg', '.jpeg', '.tiff', '.webp'].includes(ext)
    ) {
      return {
        parse: (buffer, fileName) => doclingOcr.extract(buffer, fileName),
      };
    }

    throw new BadRequestError(
      'Unsupported file format. Supported formats: PDF, DOCX, TXT, CSV, XLSX.'
    );
  },
};
