import { env } from '../../config/env';
import { EmbeddingProvider, LLMProvider } from '../types/ai.types';
import { AnthropicProvider } from './anthropic.provider';
import { createEmbeddingProvider } from './embedding.provider';
import { GeminiProvider } from './gemini.provider';

let llmInstance: LLMProvider | null = null;
let embeddingInstance: EmbeddingProvider | null = null;

export const modelFactory = {
  getLLMProvider(): LLMProvider {
    if (!llmInstance) {
      llmInstance =
        env.LLM_PROVIDER === 'anthropic'
          ? new AnthropicProvider()
          : new GeminiProvider();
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
