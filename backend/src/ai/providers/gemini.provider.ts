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

const FALLBACK_MODELS = ['gemini-2.5-flash-lite', 'gemini-2.0-flash'];

function isTransientHighDemandError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes('503') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('high demand') ||
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Google Gemini LLM provider using the official @google/genai SDK.
 * Includes automatic retry with backoff and fallback model routing on
 * transient 503 UNAVAILABLE / high-demand spikes.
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

  private getCandidateModels(): string[] {
    const candidates = [this.model];
    for (const fb of FALLBACK_MODELS) {
      if (!candidates.includes(fb)) {
        candidates.push(fb);
      }
    }
    return candidates;
  }

  async generate(params: {
    systemPrompt: string;
    messages: LLMMessage[];
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; usage?: TokenUsage }> {
    const client = this.getClient();
    const candidates = this.getCandidateModels();
    let lastError: unknown;

    for (const modelName of candidates) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await client.models.generateContent({
            model: modelName,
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
        } catch (err) {
          lastError = err;
          if (!isTransientHighDemandError(err)) {
            throw err;
          }
          logger.warn('Gemini transient 503/429 during generate, retrying', {
            model: modelName,
            attempt: attempt + 1,
          });
          await sleep(700 * (attempt + 1));
        }
      }
    }

    throw new AppError(
      'The AI service is temporarily experiencing high demand. Please try again in a few seconds.',
      503,
      'AI_SERVICE_UNAVAILABLE',
      lastError instanceof Error ? lastError.message : undefined
    );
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
    const candidates = this.getCandidateModels();
    let fullText = '';
    let finalUsage: TokenUsage | undefined;
    let lastError: unknown;

    for (const modelName of candidates) {
      for (let attempt = 0; attempt < 2; attempt++) {
        if (params.signal?.aborted) {
          callbacks.onComplete(fullText, finalUsage);
          return;
        }

        try {
          const responseStream = await client.models.generateContentStream({
            model: modelName,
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
              callbacks.onComplete(fullText, finalUsage);
              return;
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
          return;
        } catch (error) {
          if (params.signal?.aborted) {
            logger.info('Gemini stream aborted by client');
            callbacks.onComplete(fullText, finalUsage);
            return;
          }

          lastError = error;
          // Only retry or switch models if no tokens were streamed yet
          if (fullText.length === 0 && isTransientHighDemandError(error)) {
            logger.warn('Gemini transient 503/429 during stream, retrying', {
              model: modelName,
              attempt: attempt + 1,
            });
            await sleep(700 * (attempt + 1));
            continue;
          }

          const err =
            error instanceof Error ? error : new Error('Gemini streaming failed');
          callbacks.onError(err);
          return;
        }
      }
    }

    callbacks.onError(
      new Error(
        lastError && isTransientHighDemandError(lastError)
          ? 'The AI service is temporarily experiencing high demand. Please try again in a few seconds.'
          : 'Failed to generate AI response.'
      )
    );
  }
}
