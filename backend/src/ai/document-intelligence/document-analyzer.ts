import { PageSegment, TextChunk, chunkingService } from '../chunking/chunking.service';

export interface DocumentAnalysisResult {
  totalCharacters: number;
  totalWords: number;
  pageCount: number;
  chunks: TextChunk[];
}

export const documentAnalyzer = {
  /**
   * Analyzes extracted document pages, computes basic corpus statistics,
   * and splits the content into overlapping RAG chunks.
   */
  analyzeAndChunk(pages: PageSegment[]): DocumentAnalysisResult {
    const chunks = chunkingService.splitIntoChunks(pages);
    const fullText = pages.map((p) => p.text).join('\n');
    const totalWords = fullText.trim() ? fullText.trim().split(/\s+/).length : 0;

    return {
      totalCharacters: fullText.length,
      totalWords,
      pageCount: pages.length,
      chunks,
    };
  },
};
