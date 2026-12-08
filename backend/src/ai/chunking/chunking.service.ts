import { ChunkingOptions, defaultChunkingConfig } from './chunking.config';

export interface PageSegment {
  pageNumber: number | null;
  text: string;
  metadata?: Record<string, unknown>;
}

export interface TextChunk {
  chunkIndex: number;
  content: string;
  pageNumber: number | null;
  metadata: Record<string, unknown>;
}

/**
 * Splits extracted document pages into overlapping semantic chunks while
 * preserving page numbers and metadata for accurate source citations.
 */
export const chunkingService = {
  normalizeText(raw: string): string {
    return raw
      .replace(/\r\n/g, '\n')
      .replace(/\u0000/g, '')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  },

  splitIntoChunks(
    pages: PageSegment[],
    options: Partial<ChunkingOptions> = {}
  ): TextChunk[] {
    const config: ChunkingOptions = { ...defaultChunkingConfig, ...options };
    const chunks: TextChunk[] = [];
    let chunkIndex = 0;

    for (const page of pages) {
      const normalized = this.normalizeText(page.text);
      if (!normalized) continue;

      if (normalized.length <= config.chunkSize) {
        chunks.push({
          chunkIndex: chunkIndex++,
          content: normalized,
          pageNumber: page.pageNumber,
          metadata: {
            ...(page.metadata ?? {}),
            charCount: normalized.length,
          },
        });
        continue;
      }

      let start = 0;
      while (start < normalized.length) {
        let end = Math.min(start + config.chunkSize, normalized.length);

        // Prefer breaking at paragraph or sentence boundaries for cleaner context
        if (end < normalized.length) {
          const slice = normalized.slice(start, end);
          const lastBreak = Math.max(
            slice.lastIndexOf('\n\n'),
            slice.lastIndexOf('. '),
            slice.lastIndexOf('! '),
            slice.lastIndexOf('? ')
          );
          if (lastBreak > config.chunkSize * 0.4) {
            end = start + lastBreak + 1;
          }
        }

        const content = normalized.slice(start, end).trim();
        if (content.length >= config.minChunkSize || chunks.length === 0) {
          chunks.push({
            chunkIndex: chunkIndex++,
            content,
            pageNumber: page.pageNumber,
            metadata: {
              ...(page.metadata ?? {}),
              charCount: content.length,
            },
          });
        }

        if (end >= normalized.length) break;
        const nextStart = end - config.chunkOverlap;
        start = nextStart > start ? nextStart : end;
      }
    }

    return chunks;
  },
};
