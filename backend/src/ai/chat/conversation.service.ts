import { Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';
import { ForbiddenError, NotFoundError } from '../../utils/errors';

export const conversationService = {
  async create(params: {
    workspaceId: string;
    userId: string;
    title?: string;
    selectedDocumentIds?: string[];
  }) {
    if (params.selectedDocumentIds && params.selectedDocumentIds.length > 0) {
      const validCount = await prisma.document.count({
        where: {
          id: { in: params.selectedDocumentIds },
          workspaceId: params.workspaceId,
          status: { not: 'DELETED' },
        },
      });
      if (validCount !== params.selectedDocumentIds.length) {
        throw new ForbiddenError('One or more selected documents are not accessible');
      }
    }

    return prisma.conversation.create({
      data: {
        workspaceId: params.workspaceId,
        userId: params.userId,
        title: params.title?.trim() || 'New Conversation',
        selectedDocumentIds: params.selectedDocumentIds ?? [],
      },
    });
  },

  async list(workspaceId: string, userId: string, page = 1, limit = 30) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.conversation.findMany({
        where: { workspaceId, userId },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
        include: {
          _count: { select: { messages: true } },
        },
      }),
      prisma.conversation.count({
        where: { workspaceId, userId },
      }),
    ]);

    return {
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  },

  async getById(conversationId: string, workspaceId: string, userId: string) {
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: conversationId,
        workspaceId,
        userId,
      },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundError('Conversation not found');
    }

    return conversation;
  },

  async updateTitle(
    conversationId: string,
    workspaceId: string,
    userId: string,
    title: string
  ) {
    const existing = await prisma.conversation.findFirst({
      where: { id: conversationId, workspaceId, userId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError('Conversation not found');
    }

    return prisma.conversation.update({
      where: { id: conversationId },
      data: { title: title.trim() },
    });
  },

  async remove(conversationId: string, workspaceId: string, userId: string) {
    const existing = await prisma.conversation.findFirst({
      where: { id: conversationId, workspaceId, userId },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundError('Conversation not found');
    }

    await prisma.conversation.delete({
      where: { id: conversationId },
    });
  },

  async updateFeedback(params: {
    conversationId: string;
    messageId: string;
    workspaceId: string;
    userId: string;
    feedback: 'up' | 'down' | null;
  }) {
    const message = await prisma.message.findFirst({
      where: {
        id: params.messageId,
        conversationId: params.conversationId,
        conversation: {
          workspaceId: params.workspaceId,
          userId: params.userId,
        },
      },
    });

    if (!message) {
      throw new NotFoundError('Message not found');
    }

    return prisma.message.update({
      where: { id: params.messageId },
      data: { feedback: params.feedback },
    });
  },

  async appendMessage(params: {
    conversationId: string;
    role: 'USER' | 'ASSISTANT' | 'SYSTEM';
    content: string;
    sources?: Prisma.InputJsonValue;
    tokenUsage?: Prisma.InputJsonValue;
  }) {
    const [message] = await prisma.$transaction([
      prisma.message.create({
        data: {
          conversationId: params.conversationId,
          role: params.role,
          content: params.content,
          sources: params.sources,
          tokenUsage: params.tokenUsage,
        },
      }),
      prisma.conversation.update({
        where: { id: params.conversationId },
        data: { updatedAt: new Date() },
      }),
    ]);

    return message;
  },
};
