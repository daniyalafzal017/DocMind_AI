import { describe, expect, it, vi } from 'vitest';
import { contextBuilder } from '../src/ai/rag/context.builder';
import { citationBuilder } from '../src/ai/utils/citation-builder';
import { promptBuilder } from '../src/ai/utils/prompt-builder';
import { ragPipeline } from '../src/ai/rag/rag.pipeline';
import { retrieverService } from '../src/ai/rag/retriever.service';
import { modelFactory } from '../src/ai/providers/model.factory';

describe('RAG Pipeline & Citation Attribution', () => {
  it('builds bounded context and extracts deduplicated citations', () => {
    const chunks = [
      {
        id: 'c1',
        documentId: 'doc-1',
        documentName: 'Company_Policies.pdf',
        chunkIndex: 4,
        content: 'Employees receive 20 days of annual leave per year.',
        pageNumber: 12,
        similarity: 0.91,
      },
      {
        id: 'c1-dup',
        documentId: 'doc-1',
        documentName: 'Company_Policies.pdf',
        chunkIndex: 4,
        content: 'Employees receive 20 days of annual leave per year.',
        pageNumber: 12,
        similarity: 0.91,
      },
    ];

    const { contextBlock, includedChunks } = contextBuilder.build(chunks, 1000);
    expect(includedChunks).toHaveLength(2);
    expect(contextBlock).toContain('Company_Policies.pdf');
    expect(contextBlock).toContain('Page 12');

    const citations = citationBuilder.fromChunks(includedChunks);
    expect(citations).toHaveLength(1);
    expect(citations[0].documentName).toBe('Company_Policies.pdf');
    expect(citations[0].pageNumber).toBe(12);
  });

  it('instructs Claude strictly in documents_only mode when no context exists', () => {
    const { systemPrompt } = promptBuilder.buildMessages({
      question: 'What is the leave policy?',
      contextBlock: '',
      history: [],
      mode: 'documents_only',
    });
    expect(systemPrompt).toContain('Do NOT answer from general knowledge');
  });

  it('executes end-to-end RAG pipeline with mocked retriever and Claude provider', async () => {
    vi.spyOn(retrieverService, 'retrieve').mockResolvedValueOnce([
      {
        id: 'chunk-1',
        documentId: 'doc-1',
        documentName: 'Company_Policies.pdf',
        chunkIndex: 0,
        content: 'Full-time staff are granted 20 days of paid annual leave.',
        pageNumber: 12,
        similarity: 0.94,
      },
    ]);

    vi.spyOn(modelFactory, 'getLLMProvider').mockReturnValueOnce({
      name: 'mock-claude',
      generate: vi.fn().mockResolvedValueOnce({
        text: 'Employees receive 20 days of paid annual leave [Company_Policies.pdf — Page 12].',
        usage: { inputTokens: 120, outputTokens: 25 },
      }),
      stream: vi.fn(),
    });

    const result = await ragPipeline.execute({
      workspaceId: 'ws-1',
      question: 'What is the annual leave policy?',
      history: [],
      mode: 'documents_only',
    });

    expect(result.answer).toContain('20 days');
    expect(result.sources).toHaveLength(1);
    expect(result.sources[0].pageNumber).toBe(12);
    expect(result.usage?.inputTokens).toBe(120);
  });
});
