import { Prisma } from '@prisma/client';
import { documentAnalyzer } from '../ai/document-intelligence/document-analyzer';
import { embeddingProcessor } from '../ai/embeddings/embedding.processor';
import { prisma } from '../database/prisma';
import { logger } from '../utils/logger';
import { parserFactory } from '../modules/documents/parsers/parser.factory';
import { storageService } from '../modules/documents/storage.service';

/**
 * Asynchronous in-process document processing pipeline.
 * Extracts text, chunks content, generates vector embeddings, and updates job status.
 */
export const documentQueue = {
  enqueue(documentId: string, workspaceId: string) {
    setImmediate(() => {
      this.processDocument(documentId, workspaceId).catch((err) => {
        logger.error('Background document processing crashed', {
          documentId,
          error: err instanceof Error ? err.message : String(err),
        });
      });
    });
  },

  async processDocument(documentId: string, workspaceId: string): Promise<void> {
    const job = await prisma.processingJob.create({
      data: {
        documentId,
        status: 'RUNNING',
        attempts: 1,
        startedAt: new Date(),
      },
    });

    try {
      const doc = await prisma.document.findFirst({
        where: { id: documentId, workspaceId },
      });
      if (!doc || doc.status === 'DELETED') {
        await prisma.processingJob.update({
          where: { id: job.id },
          data: { status: 'FAILED', error: 'Document not found', completedAt: new Date() },
        });
        return;
      }

      await prisma.document.update({
        where: { id: doc.id },
        data: {
          status: 'PROCESSING',
          processingProgress: 15,
          processingError: null,
        },
      });

      const buffer = await storageService.read(doc.storageKey);
      const parser = parserFactory.getParser(doc.mimeType, doc.originalName);
      const parsed = await parser.parse(buffer, doc.originalName);

      await prisma.document.update({
        where: { id: doc.id },
        data: {
          pageCount: parsed.pageCount,
          extractedTextMetadata: parsed.metadata as Prisma.InputJsonValue,
          processingProgress: 35,
        },
      });

      const analysis = documentAnalyzer.analyzeAndChunk(parsed.pages);

      if (analysis.chunks.length === 0) {
        throw new Error(
          'No readable text could be extracted from this document.'
        );
      }

      await embeddingProcessor.indexDocumentChunks({
        documentId: doc.id,
        workspaceId,
        chunks: analysis.chunks,
        onProgress: async (percent) => {
          await prisma.document.update({
            where: { id: doc.id },
            data: { processingProgress: percent },
          });
        },
      });

      await prisma.$transaction([
        prisma.document.update({
          where: { id: doc.id },
          data: {
            status: 'INDEXED',
            processingProgress: 100,
            extractedTextMetadata: {
              ...parsed.metadata,
              totalCharacters: analysis.totalCharacters,
              totalWords: analysis.totalWords,
              chunkCount: analysis.chunks.length,
            } as Prisma.InputJsonValue,
          },
        }),
        prisma.processingJob.update({
          where: { id: job.id },
          data: {
            status: 'COMPLETED',
            completedAt: new Date(),
          },
        }),
      ]);

      logger.info('Document successfully processed and indexed', {
        documentId: doc.id,
        chunks: analysis.chunks.length,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Document processing failed';
      logger.error('Document processing failed', {
        documentId,
        error: message,
      });

      await prisma.$transaction([
        prisma.document.update({
          where: { id: documentId },
          data: {
            status: 'FAILED',
            processingError: message,
          },
        }),
        prisma.processingJob.update({
          where: { id: job.id },
          data: {
            status: 'FAILED',
            error: message,
            completedAt: new Date(),
          },
        }),
      ]);
    }
  },
};
