import { env } from '../../config/env';
import { AppError } from '../../utils/errors';
import {
  LLMMessage,
  LLMProvider,
  LLMStreamCallbacks,
  TokenUsage,
} from '../types/ai.types';

/**
 * Neon AI Gateway LLM provider using the OpenAI-compatible /v1/chat/completions endpoint.
 * Reads NEON_AI_GATEWAY_BASE_URL and NEON_AI_GATEWAY_TOKEN injected by Neon.
 */
export class NeonGatewayProvider implements LLMProvider {
  public readonly name = 'neon-gateway';
  private readonly baseUrl: string;
  private readonly token: string;
  private readonly model: string;

  constructor() {
    this.baseUrl = env.NEON_AI_GATEWAY_BASE_URL.replace(/\/+$/, '');
    this.token = env.NEON_AI_GATEWAY_TOKEN;
    this.model = env.NEON_AI_GATEWAY_MODEL;
  }

  private assertConfigured() {
    if (!this.baseUrl || !this.token) {
      throw new AppError(
        'Neon AI Gateway is not configured (NEON_AI_GATEWAY_BASE_URL / NEON_AI_GATEWAY_TOKEN missing).',
        503,
        'AI_PROVIDER_NOT_CONFIGURED'
      );
    }
  }

  async generate(params: {
    systemPrompt: string;
    messages: LLMMessage[];
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; usage?: TokenUsage }> {
    this.assertConfigured();

    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.token}`,
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: params.maxTokens ?? 2048,
        temperature: params.temperature ?? 0.2,
        messages: [
          { role: 'system', content: params.systemPrompt },
          ...params.messages,
        ],
      }),
    });

    if (!response.ok) {
      const errBody = await response.text();
      throw new AppError(
        `Neon AI Gateway error (${response.status}): ${errBody}`,
        502,
        'AI_GATEWAY_ERROR'
      );
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
      usage?: { prompt_tokens?: number; completion_tokens?: number };
    };

    return {
      text: json.choices?.[0]?.message?.content ?? '',
      usage: json.usage
        ? {
            inputTokens: json.usage.prompt_tokens ?? 0,
            outputTokens: json.usage.completion_tokens ?? 0,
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
    this.assertConfigured();
    let fullText = '';

    try {
      const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.token}`,
        },
        signal: params.signal,
        body: JSON.stringify({
          model: this.model,
          max_tokens: params.maxTokens ?? 2048,
          temperature: params.temperature ?? 0.2,
          stream: true,
          messages: [
            { role: 'system', content: params.systemPrompt },
            ...params.messages,
          ],
        }),
      });

      if (!response.ok || !response.body) {
        const errText = await response.text().catch(() => '');
        throw new Error(`Neon AI Gateway stream error (${response.status}): ${errText}`);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data:')) continue;
          const payload = trimmed.slice(5).trim();
          if (payload === '[DONE]') continue;
          const parsed = JSON.parse(payload) as {
            choices?: Array<{ delta?: { content?: string } }>;
          };
          const delta = parsed.choices?.[0]?.delta?.content ?? '';
          if (delta) {
            fullText += delta;
            callbacks.onToken(delta);
          }
        }
      }

      callbacks.onComplete(fullText);
    } catch (error) {
      if (params.signal?.aborted) {
        callbacks.onComplete(fullText);
        return;
      }
      callbacks.onError(
        error instanceof Error ? error : new Error('Neon AI Gateway streaming failed')
      );
    }
  }
}
