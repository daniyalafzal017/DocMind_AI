import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import { logger } from '../../utils/logger';
import {
  LLMMessage,
  LLMProvider,
  LLMStreamCallbacks,
  TokenUsage,
} from '../types/ai.types';

/**
 * Google Gemini LLM provider using the official @google/genai SDK.
 * Strictly used for text generation and streaming; embeddings remain on the
 * dedicated EmbeddingProvider (Xenova/bge-m3).
 */
export class GeminiProvider implements LLMProvider {
  public readonly name = 'gemini';
  private client: GoogleGenAI | null = null;
  private readonly model: string;

  constructor() {
    this.model = env.GEMINI_MODEL;
    if (env.GEMINI_API_KEY) {
      this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    }
  }

  private getClient(): GoogleGenAI {
    if (!this.client) {
      throw new AppError(
        'Gemini API key is not configured. Please set GEMINI_API_KEY in backend environment variables.',
        503,
        'AI_PROVIDER_NOT_CONFIGURED'
      );
    }
    return this.client;
  }

  private formatContents(messages: LLMMessage[]) {
    return messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));
  }

  async generate(params: {
    systemPrompt: string;
    messages: LLMMessage[];
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; usage?: TokenUsage }> {
    const client = this.getClient();

    const response = await client.models.generateContent({
      model: this.model,
      contents: this.formatContents(params.messages),
      config: {
        systemInstruction: params.systemPrompt,
        maxOutputTokens: params.maxTokens ?? 2048,
        temperature: params.temperature ?? 0.2,
      },
    });

    const text = response.text ?? '';
    const usageMeta = response.usageMetadata;

    return {
      text,
      usage: usageMeta
        ? {
            inputTokens: usageMeta.promptTokenCount ?? 0,
            outputTokens: usageMeta.candidatesTokenCount ?? 0,
          }
        : undefined,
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
    let finalUsage: TokenUsage | undefined;

    try {
      const responseStream = await client.models.generateContentStream({
        model: this.model,
        contents: this.formatContents(params.messages),
        config: {
          systemInstruction: params.systemPrompt,
          maxOutputTokens: params.maxTokens ?? 2048,
          temperature: params.temperature ?? 0.2,
          abortSignal: params.signal,
        },
      });

      for await (const chunk of responseStream) {
        if (params.signal?.aborted) {
          logger.info('Gemini stream aborted by client');
          break;
        }

        const delta = chunk.text ?? '';
        if (delta) {
          fullText += delta;
          callbacks.onToken(delta);
        }

        if (chunk.usageMetadata) {
          finalUsage = {
            inputTokens: chunk.usageMetadata.promptTokenCount ?? 0,
            outputTokens: chunk.usageMetadata.candidatesTokenCount ?? 0,
          };
        }
      }

      callbacks.onComplete(fullText, finalUsage);
    } catch (error) {
      if (params.signal?.aborted) {
        logger.info('Gemini stream aborted by client');
        callbacks.onComplete(fullText, finalUsage);
        return;
      }
      const err =
        error instanceof Error ? error : new Error('Gemini streaming failed');
      callbacks.onError(err);
    }
  }
}
