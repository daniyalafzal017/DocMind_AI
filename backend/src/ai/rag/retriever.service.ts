import { env } from '../../config/env';
import { embeddingService } from '../embeddings/embedding.service';
import { RetrievedChunk } from '../types/ai.types';
import { similaritySearch } from './similarity.search';

export const retrieverService = {
  /**
   * Embeds the user query and retrieves the top-K most relevant chunks
   * scoped strictly to the user's workspace (and optional document selection).
   */
  async retrieve(params: {
    workspaceId: string;
    query: string;
    documentIds?: string[];
    topK?: number;
    similarityThreshold?: number;
  }): Promise<RetrievedChunk[]> {
    const queryEmbedding = await embeddingService.embedQuery(params.query);

    return similaritySearch.search({
      workspaceId: params.workspaceId,
      queryEmbedding,
      topK: params.topK ?? env.RAG_TOP_K,
      similarityThreshold:
        params.similarityThreshold ?? env.RAG_SIMILARITY_THRESHOLD,
      documentIds: params.documentIds,
    });
  },
};
