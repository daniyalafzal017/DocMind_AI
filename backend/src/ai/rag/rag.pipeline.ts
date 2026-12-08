import {
  ChatMode,
  CitationSource,
  LLMMessage,
  LLMStreamCallbacks,
  TokenUsage,
} from '../types/ai.types';
import { modelFactory } from '../providers/model.factory';
import { citationBuilder } from '../utils/citation-builder';
import { promptBuilder } from '../utils/prompt-builder';
import { contextBuilder } from './context.builder';
import { retrieverService } from './retriever.service';

export interface RagQueryInput {
  workspaceId: string;
  question: string;
  history: LLMMessage[];
  documentIds?: string[];
  mode?: ChatMode;
  topK?: number;
}

export interface RagResult {
  answer: string;
  sources: CitationSource[];
  usage?: TokenUsage;
}

/**
 * Orchestrates the end-to-end Retrieval-Augmented Generation (RAG) flow:
 * 1. Embed query -> 2. Vector similarity search -> 3. Build bounded context ->
 * 4. Construct prompt -> 5. Generate or stream answer via Claude -> 6. Return citations.
 */
export const ragPipeline = {
  async execute(input: RagQueryInput): Promise<RagResult> {
    const mode = input.mode ?? 'documents_only';
    const retrieved = await retrieverService.retrieve({
      workspaceId: input.workspaceId,
      query: input.question,
      documentIds: input.documentIds,
      topK: input.topK,
    });

    const { contextBlock, includedChunks } = contextBuilder.build(retrieved);
    const sources = citationBuilder.fromChunks(includedChunks);

    // If documents_only mode and no relevant chunks were found, return a clear deterministic response
    // or let Claude explain the gap without hallucinating.
    const { systemPrompt, messages } = promptBuilder.buildMessages({
      question: input.question,
      contextBlock,
      history: input.history,
      mode,
    });

    const llm = modelFactory.getLLMProvider();
    const result = await llm.generate({
      systemPrompt,
      messages,
    });

    return {
      answer: result.text,
      sources,
      usage: result.usage,
    };
  },

  async stream(
    input: RagQueryInput & { signal?: AbortSignal },
    callbacks: LLMStreamCallbacks & {
      onSources: (sources: CitationSource[]) => void;
    }
  ): Promise<void> {
    const mode = input.mode ?? 'documents_only';
    const retrieved = await retrieverService.retrieve({
      workspaceId: input.workspaceId,
      query: input.question,
      documentIds: input.documentIds,
      topK: input.topK,
    });

    const { contextBlock, includedChunks } = contextBuilder.build(retrieved);
    const sources = citationBuilder.fromChunks(includedChunks);
    callbacks.onSources(sources);

    const { systemPrompt, messages } = promptBuilder.buildMessages({
      question: input.question,
      contextBlock,
      history: input.history,
      mode,
    });

    const llm = modelFactory.getLLMProvider();
    await llm.stream(
      {
        systemPrompt,
        messages,
        signal: input.signal,
      },
      callbacks
    );
  },
};
