import * as XLSX from 'xlsx';
import { PageSegment } from '../../../ai/chunking/chunking.service';
import { DocumentParser, ParsedDocument } from './parser.types';

export const xlsxParser: DocumentParser = {
  async parse(buffer: Buffer): Promise<ParsedDocument> {
    const workbook = XLSX.read(buffer, { type: 'buffer' });
    const pages: PageSegment[] = [];
    let totalRows = 0;

    workbook.SheetNames.forEach((sheetName, idx) => {
      const sheet = workbook.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
        defval: '',
      });
      totalRows += rows.length;

      const formattedRows = rows.map((row, rowIdx) => {
        const pairs = Object.entries(row)
          .map(([k, v]) => `${k}: ${String(v)}`)
          .join(' | ');
        return `Row ${rowIdx + 1}: ${pairs}`;
      });

      const text = `Sheet: ${sheetName}\n${formattedRows.join('\n')}`.trim();
      if (text) {
        pages.push({
          pageNumber: idx + 1,
          text,
          metadata: {
            sourceType: 'xlsx',
            sheetName,
            rowCount: rows.length,
          },
        });
      }
    });

    return {
      pages,
      pageCount: workbook.SheetNames.length || 1,
      metadata: {
        format: 'xlsx',
        sheetNames: workbook.SheetNames,
        totalRows,
      },
    };
  },
};
