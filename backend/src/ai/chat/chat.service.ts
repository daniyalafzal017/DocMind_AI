import { Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';
import { ForbiddenError } from '../../utils/errors';
import { ragPipeline } from '../rag/rag.pipeline';
import { ChatMode, LLMMessage } from '../types/ai.types';
import { conversationService } from './conversation.service';

export const chatService = {
  async sendMessage(params: {
    conversationId: string;
    workspaceId: string;
    userId: string;
    content: string;
    documentIds?: string[];
    mode?: ChatMode;
  }) {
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

    // Persist user message first
    const userMessage = await conversationService.appendMessage({
      conversationId: conversation.id,
      role: 'USER',
      content: params.content,
    });

    // Auto-title conversation on first user message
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

    const history: LLMMessage[] = conversation.messages
      .filter((m) => m.role === 'USER' || m.role === 'ASSISTANT')
      .map((m) => ({
        role: m.role === 'USER' ? 'user' : 'assistant',
        content: m.content,
      }));

    const ragResult = await ragPipeline.execute({
      workspaceId: params.workspaceId,
      question: params.content,
      history,
      documentIds: activeDocIds && activeDocIds.length > 0 ? activeDocIds : undefined,
      mode: params.mode ?? 'documents_only',
    });

    const assistantMessage = await conversationService.appendMessage({
      conversationId: conversation.id,
      role: 'ASSISTANT',
      content: ragResult.answer,
      sources: ragResult.sources as unknown as Prisma.InputJsonValue,
      tokenUsage: ragResult.usage as unknown as Prisma.InputJsonValue,
    });

    return {
      userMessage,
      assistantMessage,
      sources: ragResult.sources,
    };
  },
};
