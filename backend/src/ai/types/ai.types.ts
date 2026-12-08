export type ChatMode = 'documents_only' | 'hybrid';

export interface RetrievedChunk {
  id: string;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  content: string;
  pageNumber: number | null;
  similarity: number;
  metadata?: Record<string, unknown> | null;
}

export interface CitationSource {
  documentId: string;
  documentName: string;
  pageNumber: number | null;
  chunkIndex: number;
  similarity: number;
  excerpt: string;
}

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface LLMMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface LLMStreamCallbacks {
  onToken: (token: string) => void;
  onComplete: (fullText: string, usage?: TokenUsage) => void;
  onError: (error: Error) => void;
}

export interface LLMProvider {
  readonly name: string;
  generate(params: {
    systemPrompt: string;
    messages: LLMMessage[];
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ text: string; usage?: TokenUsage }>;

  stream(
    params: {
      systemPrompt: string;
      messages: LLMMessage[];
      maxTokens?: number;
      temperature?: number;
      signal?: AbortSignal;
    },
    callbacks: LLMStreamCallbacks
  ): Promise<void>;
}

export interface EmbeddingProvider {
  readonly name: string;
  readonly model: string;
  readonly dimensions: number;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}
