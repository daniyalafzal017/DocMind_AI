import { PageSegment } from '../../../ai/chunking/chunking.service';

export interface ParsedDocument {
  pages: PageSegment[];
  pageCount: number;
  metadata: Record<string, unknown>;
}

export interface DocumentParser {
  parse(buffer: Buffer, fileName: string): Promise<ParsedDocument>;
}
