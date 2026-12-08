import { env } from '../../config/env';
import { EmbeddingProvider, LLMProvider } from '../types/ai.types';
import { AnthropicProvider } from './anthropic.provider';
import { createEmbeddingProvider } from './embedding.provider';
import { GeminiProvider } from './gemini.provider';
import { NeonGatewayProvider } from './neon-gateway.provider';

let llmInstance: LLMProvider | null = null;
let embeddingInstance: EmbeddingProvider | null = null;

export const modelFactory = {
  getLLMProvider(): LLMProvider {
    if (!llmInstance) {
      if (env.LLM_PROVIDER === 'anthropic') {
        llmInstance = new AnthropicProvider();
      } else if (env.LLM_PROVIDER === 'neon-gateway') {
        llmInstance = new NeonGatewayProvider();
      } else {
        llmInstance = new GeminiProvider();
      }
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
