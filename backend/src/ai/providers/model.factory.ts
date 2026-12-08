import { EmbeddingProvider, LLMProvider } from '../types/ai.types';
import { AnthropicProvider } from './anthropic.provider';
import { createEmbeddingProvider } from './embedding.provider';

let llmInstance: LLMProvider | null = null;
let embeddingInstance: EmbeddingProvider | null = null;

export const modelFactory = {
  getLLMProvider(): LLMProvider {
    if (!llmInstance) {
      llmInstance = new AnthropicProvider();
    }
    return llmInstance;
  },

  getEmbeddingProvider(): EmbeddingProvider {
    if (!embeddingInstance) {
      embeddingInstance = createEmbeddingProvider();
    }
    return embeddingInstance;
  },
};
