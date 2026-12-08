import { parse } from 'csv-parse/sync';
import { DocumentParser, ParsedDocument } from './parser.types';

export const csvParser: DocumentParser = {
  async parse(buffer: Buffer): Promise<ParsedDocument> {
    const raw = buffer.toString('utf-8');
    const records = parse(raw, {
      columns: true,
      skip_empty_lines: true,
      relax_column_count: true,
    }) as Record<string, string>[];

    const lines = records.map((row, idx) => {
      const pairs = Object.entries(row)
        .map(([key, value]) => `${key}: ${value}`)
        .join(' | ');
      return `Row ${idx + 1}: ${pairs}`;
    });

    const text = lines.join('\n').trim();

    return {
      pages: text
        ? [
            {
              pageNumber: 1,
              text,
              metadata: { sourceType: 'csv', rowCount: records.length },
            },
          ]
        : [],
      pageCount: records.length,
      metadata: {
        format: 'csv',
        recordCount: records.length,
      },
    };
  },
};
