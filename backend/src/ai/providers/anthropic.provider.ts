import Anthropic from '@anthropic-ai/sdk';
import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import { logger } from '../../utils/logger';
import { LLMMessage, LLMProvider, LLMStreamCallbacks, TokenUsage } from '../types/ai.types';

/**
 * Anthropic Claude LLM provider.
 * Strictly used for text generation and streaming; never used for embeddings.
 */
export class AnthropicProvider implements LLMProvider {
  public readonly name = 'anthropic';
  private client: Anthropic | null = null;
  private readonly model: string;

  constructor() {
    this.model = env.ANTHROPIC_MODEL;
    if (env.ANTHROPIC_API_KEY) {
      this.client = new Anthropic({
        apiKey: env.ANTHROPIC_API_KEY,
      });
    }
  }

  private getClient(): Anthropic {
    if (!this.client) {
      throw new AppError(
        'Anthropic API key is not configured. Please set ANTHROPIC_API_KEY in backend environment variables.',
        503,
        'AI_PROVIDER_NOT_CONFIGURED'
      );
    }
    return this.client;
  }

  async generate(params: {
    systemPrompt: string;
    messages: LLMMessage[];
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; usage?: TokenUsage }> {
    const client = this.getClient();

    const response = await client.messages.create({
      model: this.model,
      max_tokens: params.maxTokens ?? 2048,
      temperature: params.temperature ?? 0.2,
      system: params.systemPrompt,
      messages: params.messages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
    });

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => ('text' in block ? block.text : ''))
      .join('');

    return {
      text,
      usage: {
        inputTokens: response.usage.input_tokens,
        outputTokens: response.usage.output_tokens,
      },
    };
  }

  async stream(
    params: {
      systemPrompt: string;
      messages: LLMMessage[];
      maxTokens?: number;
      temperature?: number;
      signal?: AbortSignal;
    },
    callbacks: LLMStreamCallbacks
  ): Promise<void> {
    const client = this.getClient();
    let fullText = '';

    try {
      const stream = client.messages.stream(
        {
          model: this.model,
          max_tokens: params.maxTokens ?? 2048,
          temperature: params.temperature ?? 0.2,
          system: params.systemPrompt,
          messages: params.messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
        },
        { signal: params.signal }
      );

      stream.on('text', (delta) => {
        fullText += delta;
        callbacks.onToken(delta);
      });

      const finalMessage = await stream.finalMessage();
      callbacks.onComplete(fullText, {
        inputTokens: finalMessage.usage.input_tokens,
        outputTokens: finalMessage.usage.output_tokens,
      });
    } catch (error) {
      if (params.signal?.aborted) {
        logger.info('Anthropic stream aborted by client');
        callbacks.onComplete(fullText);
        return;
      }
      const err = error instanceof Error ? error : new Error('Streaming failed');
      callbacks.onError(err);
    }
  }
}
