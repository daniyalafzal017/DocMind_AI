import { prisma } from '../../database/prisma';

export const analyticsService = {
  /**
   * Aggregates real workspace metrics for the dashboard overview.
   * All queries are strictly scoped by workspaceId and userId.
   */
  async getOverview(workspaceId: string, userId: string) {
    const [
      totalDocuments,
      processingDocuments,
      indexedDocuments,
      storageAgg,
      totalConversations,
      questionsAsked,
      recentDocuments,
      recentConversations,
    ] = await Promise.all([
      prisma.document.count({
        where: { workspaceId, status: { not: 'DELETED' } },
      }),
      prisma.document.count({
        where: {
          workspaceId,
          status: { in: ['UPLOADED', 'PENDING', 'PROCESSING'] },
        },
      }),
      prisma.document.count({
        where: { workspaceId, status: 'INDEXED' },
      }),
      prisma.document.aggregate({
        where: { workspaceId, status: { not: 'DELETED' } },
        _sum: { fileSize: true },
      }),
      prisma.conversation.count({
        where: { workspaceId, userId },
      }),
      prisma.message.count({
        where: {
          role: 'USER',
          conversation: { workspaceId, userId },
        },
      }),
      prisma.document.findMany({
        where: { workspaceId, status: { not: 'DELETED' } },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          status: true,
          pageCount: true,
          processingProgress: true,
          createdAt: true,
        },
      }),
      prisma.conversation.findMany({
        where: { workspaceId, userId },
        orderBy: { updatedAt: 'desc' },
        take: 5,
        select: {
          id: true,
          title: true,
          updatedAt: true,
          _count: { select: { messages: true } },
        },
      }),
    ]);

    return {
      stats: {
        totalDocuments,
        indexedDocuments,
        processingDocuments,
        totalConversations,
        questionsAsked,
        storageUsedBytes: storageAgg._sum.fileSize ?? 0,
      },
      recentDocuments,
      recentConversations,
    };
  },

  async getDocumentsBreakdown(workspaceId: string) {
    const byStatus = await prisma.document.groupBy({
      by: ['status'],
      where: { workspaceId, status: { not: 'DELETED' } },
      _count: { id: true },
      _sum: { fileSize: true },
    });

    const byMimeType = await prisma.document.groupBy({
      by: ['mimeType'],
      where: { workspaceId, status: { not: 'DELETED' } },
      _count: { id: true },
      _sum: { fileSize: true },
    });

    return {
      byStatus: byStatus.map((item) => ({
        status: item.status,
        count: item._count.id,
        totalSize: item._sum.fileSize ?? 0,
      })),
      byMimeType: byMimeType.map((item) => ({
        mimeType: item.mimeType,
        count: item._count.id,
        totalSize: item._sum.fileSize ?? 0,
      })),
    };
  },

  async getActivity(workspaceId: string, userId: string, days = 14) {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [messages, documents] = await Promise.all([
      prisma.message.findMany({
        where: {
          createdAt: { gte: since },
          role: 'USER',
          conversation: { workspaceId, userId },
        },
        select: { createdAt: true },
      }),
      prisma.document.findMany({
        where: {
          workspaceId,
          status: { not: 'DELETED' },
          createdAt: { gte: since },
        },
        select: { createdAt: true },
      }),
    ]);

    const dayMap = new Map<string, { date: string; questions: number; uploads: number }>();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      dayMap.set(key, { date: key, questions: 0, uploads: 0 });
    }

    for (const msg of messages) {
      const key = msg.createdAt.toISOString().slice(0, 10);
      const entry = dayMap.get(key);
      if (entry) entry.questions += 1;
    }

    for (const doc of documents) {
      const key = doc.createdAt.toISOString().slice(0, 10);
      const entry = dayMap.get(key);
      if (entry) entry.uploads += 1;
    }

    return Array.from(dayMap.values());
  },
};
