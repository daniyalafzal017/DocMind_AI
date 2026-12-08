import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import { logger } from '../../utils/logger';
import { EmbeddingProvider } from '../types/ai.types';

/**
 * Local embedding provider powered by Transformers.js (@huggingface/transformers).
 * Runs feature-extraction locally without requiring an external embeddings API key.
 */
class LocalTransformersEmbeddingProvider implements EmbeddingProvider {
  public readonly name = 'local-transformers';
  public readonly model: string;
  public readonly dimensions: number;
  private extractorPromise: Promise<unknown> | null = null;

  constructor(model: string, dimensions: number) {
    this.model = model;
    this.dimensions = dimensions;
  }

  private async getExtractor() {
    if (!this.extractorPromise) {
      this.extractorPromise = (async () => {
        logger.info('Initializing local embedding model', { model: this.model });
        const { pipeline } = await import('@huggingface/transformers');
        return pipeline('feature-extraction', this.model, {
          dtype: 'q8',
        });
      })();
    }
    return this.extractorPromise as Promise<
      (text: string, options: { pooling: string; normalize: boolean }) => Promise<{ data: Float32Array }>
    >;
  }

  async embed(text: string): Promise<number[]> {
    const extractor = await this.getExtractor();
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) {
      return new Array(this.dimensions).fill(0);
    }
    const pooling = this.model.toLowerCase().includes('bge-m3') ? 'cls' : 'mean';
    const output = await extractor(cleaned, {
      pooling,
      normalize: true,
    });
    return Array.from(output.data);
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    const results: number[][] = [];
    for (const text of texts) {
      results.push(await this.embed(text));
    }
    return results;
  }
}

/**
 * External OpenAI-compatible embeddings endpoint provider.
 * Allows switching to managed embeddings without changing RAG logic.
 */
class OpenAICompatibleEmbeddingProvider implements EmbeddingProvider {
  public readonly name = 'openai-compatible';
  public readonly model: string;
  public readonly dimensions: number;
  private readonly apiKey: string;
  private readonly apiUrl: string;

  constructor(model: string, dimensions: number, apiKey: string, apiUrl: string) {
    this.model = model;
    this.dimensions = dimensions;
    this.apiKey = apiKey;
    this.apiUrl = apiUrl || 'https://api.openai.com/v1/embeddings';
  }

  async embed(text: string): Promise<number[]> {
    const [vector] = await this.embedBatch([text]);
    return vector;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    if (!this.apiKey) {
      throw new AppError(
        'EMBEDDING_API_KEY is required when EMBEDDING_PROVIDER=openai-compatible',
        503,
        'EMBEDDING_PROVIDER_NOT_CONFIGURED'
      );
    }

    const response = await fetch(this.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        input: texts,
      }),
    });

    if (!response.ok) {
      throw new AppError(
        `External embedding provider returned ${response.status}`,
        502,
        'EMBEDDING_PROVIDER_ERROR'
      );
    }

    const json = (await response.json()) as {
      data: Array<{ embedding: number[]; index: number }>;
    };

    return json.data
      .sort((a, b) => a.index - b.index)
      .map((item) => item.embedding);
  }
}

export function createEmbeddingProvider(): EmbeddingProvider {
  if (env.EMBEDDING_PROVIDER === 'openai-compatible') {
    return new OpenAICompatibleEmbeddingProvider(
      env.EMBEDDING_MODEL,
      env.EMBEDDING_DIMENSIONS,
      env.EMBEDDING_API_KEY,
      env.EMBEDDING_API_URL
    );
  }

  return new LocalTransformersEmbeddingProvider(
    env.EMBEDDING_MODEL,
    env.EMBEDDING_DIMENSIONS
  );
}
