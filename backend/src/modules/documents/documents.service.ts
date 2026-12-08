import crypto from 'crypto';
import { prisma } from '../../database/prisma';
import { documentQueue } from '../../queues/document.queue';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../../utils/errors';
import { parserFactory } from './parsers/parser.factory';
import { storageService } from './storage.service';

export const documentsService = {
  async uploadFiles(params: {
    workspaceId: string;
    userId: string;
    files: Express.Multer.File[];
  }) {
    if (!params.files || params.files.length === 0) {
      throw new BadRequestError('Please select at least one file to upload');
    }

    const uploadedDocs = [];

    for (const file of params.files) {
      if (!parserFactory.isSupported(file.mimetype, file.originalname)) {
        throw new BadRequestError(
          `Unsupported file format for "${file.originalname}". Supported: PDF, DOCX, TXT, CSV, XLSX.`
        );
      }

      const contentHash = crypto
        .createHash('sha256')
        .update(file.buffer)
        .digest('hex');

      const duplicate = await prisma.document.findFirst({
        where: {
          workspaceId: params.workspaceId,
          contentHash,
          status: { not: 'DELETED' },
        },
        select: { id: true, originalName: true },
      });

      if (duplicate) {
        throw new ConflictError(
          `A matching document ("${duplicate.originalName}") already exists in your workspace.`
        );
      }

      const storageKey = await storageService.save({
        workspaceId: params.workspaceId,
        originalName: file.originalname,
        buffer: file.buffer,
        mimeType: file.mimetype,
      });

      const doc = await prisma.document.create({
        data: {
          workspaceId: params.workspaceId,
          uploadedBy: params.userId,
          originalName: file.originalname,
          storageKey,
          mimeType: file.mimetype,
          fileSize: file.size,
          contentHash,
          status: 'PENDING',
          processingProgress: 5,
        },
      });

      documentQueue.enqueue(doc.id, params.workspaceId);
      uploadedDocs.push(doc);
    }

    return uploadedDocs;
  },

  async list(params: {
    workspaceId: string;
    page: number;
    limit: number;
    status?: string;
    search?: string;
  }) {
    const skip = (params.page - 1) * params.limit;
    const where = {
      workspaceId: params.workspaceId,
      status: params.status
        ? (params.status as 'UPLOADED' | 'PENDING' | 'PROCESSING' | 'INDEXED' | 'FAILED')
        : { not: 'DELETED' as const },
      ...(params.search
        ? {
            originalName: {
              contains: params.search,
              mode: 'insensitive' as const,
            },
          }
        : {}),
    };

    const [items, total] = await Promise.all([
      prisma.document.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: params.limit,
        include: {
          _count: { select: { chunks: true } },
        },
      }),
      prisma.document.count({ where }),
    ]);

    return {
      items,
      pagination: {
        page: params.page,
        limit: params.limit,
        total,
        totalPages: Math.ceil(total / params.limit) || 1,
      },
    };
  },

  async getById(documentId: string, workspaceId: string) {
    const doc = await prisma.document.findFirst({
      where: {
        id: documentId,
        workspaceId,
        status: { not: 'DELETED' },
      },
      include: {
        _count: { select: { chunks: true } },
        processingJobs: {
          orderBy: { createdAt: 'desc' },
          take: 3,
        },
      },
    });

    if (!doc) {
      throw new NotFoundError('Document not found');
    }

    return doc;
  },

  async rename(documentId: string, workspaceId: string, originalName: string) {
    const existing = await this.getById(documentId, workspaceId);
    return prisma.document.update({
      where: { id: existing.id },
      data: { originalName },
    });
  },

  async remove(documentId: string, workspaceId: string) {
    const existing = await this.getById(documentId, workspaceId);

    await prisma.$transaction([
      prisma.documentChunk.deleteMany({
        where: { documentId: existing.id, workspaceId },
      }),
      prisma.document.update({
        where: { id: existing.id },
        data: { status: 'DELETED' },
      }),
    ]);

    await storageService.delete(existing.storageKey);
  },

  async reprocess(documentId: string, workspaceId: string) {
    const existing = await this.getById(documentId, workspaceId);

    const updated = await prisma.document.update({
      where: { id: existing.id },
      data: {
        status: 'PENDING',
        processingProgress: 5,
        processingError: null,
      },
    });

    documentQueue.enqueue(existing.id, workspaceId);
    return updated;
  },

  async getStatus(documentId: string, workspaceId: string) {
    const doc = await prisma.document.findFirst({
      where: { id: documentId, workspaceId, status: { not: 'DELETED' } },
      select: {
        id: true,
        status: true,
        processingProgress: true,
        processingError: true,
        pageCount: true,
        updatedAt: true,
      },
    });

    if (!doc) {
      throw new NotFoundError('Document not found');
    }
    return doc;
  },

  async getPreview(documentId: string, workspaceId: string, page?: number) {
    const doc = await this.getById(documentId, workspaceId);

    const chunks = await prisma.documentChunk.findMany({
      where: {
        documentId: doc.id,
        workspaceId,
        ...(page ? { pageNumber: page } : {}),
      },
      orderBy: { chunkIndex: 'asc' },
      take: 40,
      select: {
        id: true,
        chunkIndex: true,
        content: true,
        pageNumber: true,
      },
    });

    return {
      document: {
        id: doc.id,
        originalName: doc.originalName,
        mimeType: doc.mimeType,
        fileSize: doc.fileSize,
        status: doc.status,
        pageCount: doc.pageCount,
        extractedTextMetadata: doc.extractedTextMetadata,
        createdAt: doc.createdAt,
      },
      chunks,
    };
  },

  async downloadFile(documentId: string, workspaceId: string) {
    const doc = await this.getById(documentId, workspaceId);
    const buffer = await storageService.read(doc.storageKey);
    return {
      buffer,
      originalName: doc.originalName,
      mimeType: doc.mimeType,
    };
  },
};
