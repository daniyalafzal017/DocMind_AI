import { modelFactory } from '../providers/model.factory';

export const embeddingService = {
  getModelInfo() {
    const provider = modelFactory.getEmbeddingProvider();
    return {
      provider: provider.name,
      model: provider.model,
      dimensions: provider.dimensions,
    };
  },

  async embedQuery(query: string): Promise<number[]> {
    const provider = modelFactory.getEmbeddingProvider();
    return provider.embed(query);
  },

  async embedDocuments(texts: string[]): Promise<number[][]> {
    const provider = modelFactory.getEmbeddingProvider();
    return provider.embedBatch(texts);
  },
};
