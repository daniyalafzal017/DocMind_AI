import { CitationSource, RetrievedChunk } from '../types/ai.types';

export const citationBuilder = {
  fromChunks(chunks: RetrievedChunk[]): CitationSource[] {
    const seen = new Set<string>();
    const citations: CitationSource[] = [];

    for (const chunk of chunks) {
      const key = `${chunk.documentId}:${chunk.pageNumber ?? 'na'}:${chunk.chunkIndex}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const excerpt =
        chunk.content.length > 240
          ? `${chunk.content.slice(0, 240).trim()}...`
          : chunk.content;

      citations.push({
        documentId: chunk.documentId,
        documentName: chunk.documentName,
        pageNumber: chunk.pageNumber,
        chunkIndex: chunk.chunkIndex,
        similarity: Number(chunk.similarity.toFixed(4)),
        excerpt,
      });
    }

    return citations;
  },
};
