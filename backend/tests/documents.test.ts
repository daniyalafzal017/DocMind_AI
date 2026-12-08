import { describe, expect, it } from 'vitest';
import { chunkingService } from '../src/ai/chunking/chunking.service';
import { csvParser } from '../src/modules/documents/parsers/csv.parser';
import { parserFactory } from '../src/modules/documents/parsers/parser.factory';
import { txtParser } from '../src/modules/documents/parsers/txt.parser';

describe('Document Parsing & Chunking', () => {
  it('validates supported and unsupported file types', () => {
    expect(parserFactory.isSupported('application/pdf', 'policy.pdf')).toBe(true);
    expect(parserFactory.isSupported('text/plain', 'notes.txt')).toBe(true);
    expect(parserFactory.isSupported('text/csv', 'data.csv')).toBe(true);
    expect(parserFactory.isSupported('application/x-msdownload', 'malware.exe')).toBe(false);
  });

  it('parses TXT buffers cleanly', async () => {
    const buf = Buffer.from('Dareem DocMind knowledge base test.', 'utf-8');
    const parsed = await txtParser.parse(buf, 'readme.txt');
    expect(parsed.pageCount).toBe(1);
    expect(parsed.pages[0].text).toContain('Dareem DocMind');
  });

  it('parses CSV buffers into structured row text', async () => {
    const csv = 'Policy,Days\nAnnual Leave,20\nSick Leave,10';
    const parsed = await csvParser.parse(Buffer.from(csv, 'utf-8'), 'leave.csv');
    expect(parsed.pageCount).toBe(2);
    expect(parsed.pages[0].text).toContain('Annual Leave');
    expect(parsed.pages[0].text).toContain('20');
  });

  it('chunks multi-page text with overlap and preserves page numbers', () => {
    const longText = 'Sentence one about annual leave policy. '.repeat(40);
    const chunks = chunkingService.splitIntoChunks(
      [
        { pageNumber: 1, text: 'Short intro page.' },
        { pageNumber: 12, text: longText },
      ],
      { chunkSize: 300, chunkOverlap: 50, minChunkSize: 20 }
    );

    expect(chunks.length).toBeGreaterThan(2);
    expect(chunks[0].pageNumber).toBe(1);
    expect(chunks[1].pageNumber).toBe(12);
    expect(chunks[1].chunkIndex).toBe(1);
  });
});
