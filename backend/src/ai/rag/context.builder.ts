import { RetrievedChunk } from '../types/ai.types';
import { tokenCounter } from '../utils/token-counter';

const DEFAULT_MAX_CONTEXT_TOKENS = 4500;

export const contextBuilder = {
  /**
   * Formats retrieved chunks into a bounded context string with explicit
   * document names and page references so Claude can cite accurately.
   */
  build(
    chunks: RetrievedChunk[],
    maxTokens = DEFAULT_MAX_CONTEXT_TOKENS
  ): { contextBlock: string; includedChunks: RetrievedChunk[] } {
    if (chunks.length === 0) {
      return { contextBlock: '', includedChunks: [] };
    }

    const sections: string[] = [];
    const includedChunks: RetrievedChunk[] = [];
    let usedTokens = 0;

    for (const chunk of chunks) {
      const pageLabel =
        chunk.pageNumber !== null ? `Page ${chunk.pageNumber}` : 'Section N/A';
      const header = `[Source: ${chunk.documentName} | ${pageLabel} | Relevance: ${(chunk.similarity * 100).toFixed(1)}%]`;
      const block = `${header}\n${chunk.content}`;
      const blockTokens = tokenCounter.estimateTokens(block);

      if (usedTokens + blockTokens > maxTokens && includedChunks.length > 0) {
        break;
      }

      sections.push(block);
      includedChunks.push(chunk);
      usedTokens += blockTokens;
    }

    return {
      contextBlock: sections.join('\n\n---\n\n'),
      includedChunks,
    };
  },
};
