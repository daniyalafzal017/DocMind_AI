import { Prisma } from '@prisma/client';
import { Response } from 'express';
import { prisma } from '../../database/prisma';
import { ForbiddenError } from '../../utils/errors';
import { ragPipeline } from '../rag/rag.pipeline';
import { ChatMode, CitationSource, LLMMessage, TokenUsage } from '../types/ai.types';
import { conversationService } from './conversation.service';

function writeSseEvent(res: Response, event: string, data: unknown) {
  res.write(`event: ${event}\n`);
  res.write(`data: ${JSON.stringify(data)}\n\n`);
}

export const chatStreaming = {
  /**
   * Streams RAG-grounded Claude responses to the client over Server-Sent Events (SSE)
   * and persists both user and assistant messages with citations to PostgreSQL.
   */
  async streamResponse(params: {
    res: Response;
    conversationId: string;
    workspaceId: string;
    userId: string;
    content: string;
    documentIds?: string[];
    mode?: ChatMode;
    skipUserSave?: boolean;
    signal?: AbortSignal;
  }) {
    const { res } = params;
    const conversation = await conversationService.getById(
      params.conversationId,
      params.workspaceId,
      params.userId
    );

    const activeDocIds =
      params.documentIds ??
      ((conversation.selectedDocumentIds as string[] | null) ?? undefined);

    if (activeDocIds && activeDocIds.length > 0) {
      const count = await prisma.document.count({
        where: {
          id: { in: activeDocIds },
          workspaceId: params.workspaceId,
          status: { not: 'DELETED' },
        },
      });
      if (count !== activeDocIds.length) {
        throw new ForbiddenError('One or more selected documents are not accessible');
      }
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let userMessageId: string | undefined;
    if (!params.skipUserSave) {
      const userMsg = await conversationService.appendMessage({
        conversationId: conversation.id,
        role: 'USER',
        content: params.content,
      });
      userMessageId = userMsg.id;

      if (conversation.messages.length === 0 && conversation.title === 'New Conversation') {
        const autoTitle =
          params.content.length > 55
            ? `${params.content.slice(0, 52).trim()}...`
            : params.content.trim();
        await conversationService.updateTitle(
          conversation.id,
          params.workspaceId,
          params.userId,
          autoTitle
        );
      }
    }

    const history: LLMMessage[] = conversation.messages
      .filter((m) => m.role === 'USER' || m.role === 'ASSISTANT')
      .map((m) => ({
        role: m.role === 'USER' ? 'user' : 'assistant',
        content: m.content,
      }));

    let capturedSources: CitationSource[] = [];

    await ragPipeline.stream(
      {
        workspaceId: params.workspaceId,
        question: params.content,
        history,
        documentIds: activeDocIds && activeDocIds.length > 0 ? activeDocIds : undefined,
        mode: params.mode ?? 'documents_only',
        signal: params.signal,
      },
      {
        onSources: (sources) => {
          capturedSources = sources;
          writeSseEvent(res, 'sources', { sources, userMessageId });
        },
        onToken: (token) => {
          writeSseEvent(res, 'token', { token });
        },
        onComplete: async (fullText: string, usage?: TokenUsage) => {
          const textToSave =
            fullText.trim() || 'Generation was stopped before completion.';
          const assistantMessage = await conversationService.appendMessage({
            conversationId: conversation.id,
            role: 'ASSISTANT',
            content: textToSave,
            sources: capturedSources as unknown as Prisma.InputJsonValue,
            tokenUsage: usage as unknown as Prisma.InputJsonValue,
          });
          writeSseEvent(res, 'done', {
            message: assistantMessage,
            sources: capturedSources,
            usage,
          });
          res.end();
        },
        onError: (error: Error) => {
          writeSseEvent(res, 'error', {
            message: error.message || 'Failed to generate response',
          });
          res.end();
        },
      }
    );
  },
};
