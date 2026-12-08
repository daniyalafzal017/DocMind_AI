import { Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';
import { logger } from '../../utils/logger';
import { TextChunk } from '../chunking/chunking.service';
import { embeddingService } from './embedding.service';

const EMBEDDING_VERSION = 1;

/**
 * Generates vector embeddings for document chunks and persists them
 * in PostgreSQL using pgvector. Replaces any prior chunks for re-indexing.
 */
export const embeddingProcessor = {
  async indexDocumentChunks(params: {
    documentId: string;
    workspaceId: string;
    chunks: TextChunk[];
    onProgress?: (percent: number) => Promise<void>;
  }): Promise<number> {
    const { documentId, workspaceId, chunks, onProgress } = params;
    const modelInfo = embeddingService.getModelInfo();

    // Clear existing chunks before inserting new ones (supports safe re-indexing)
    await prisma.documentChunk.deleteMany({
      where: { documentId, workspaceId },
    });

    if (chunks.length === 0) {
      return 0;
    }

    const batchSize = 16;
    let processed = 0;

    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize);
      const vectors = await embeddingService.embedDocuments(
        batch.map((c) => c.content)
      );

      for (let j = 0; j < batch.length; j++) {
        const chunk = batch[j];
        const vectorLiteral = `[${vectors[j].join(',')}]`;

        // Use parameterized raw SQL to store pgvector column alongside relational fields
        await prisma.$executeRaw(
          Prisma.sql`
            INSERT INTO "DocumentChunk" (
              "id", "documentId", "workspaceId", "chunkIndex", "content",
              "embedding", "embeddingModel", "embeddingVersion", "pageNumber", "metadata", "createdAt"
            ) VALUES (
              gen_random_uuid()::text,
              ${documentId},
              ${workspaceId},
              ${chunk.chunkIndex},
              ${chunk.content},
              ${vectorLiteral}::vector,
              ${modelInfo.model},
              ${EMBEDDING_VERSION},
              ${chunk.pageNumber},
              ${JSON.stringify(chunk.metadata)}::jsonb,
              NOW()
            )
          `
        );
      }

      processed += batch.length;
      if (onProgress) {
        const pct = Math.min(95, 40 + Math.round((processed / chunks.length) * 55));
        await onProgress(pct);
      }
    }

    logger.info('Indexed document chunks into pgvector', {
      documentId,
      workspaceId,
      chunkCount: chunks.length,
      model: modelInfo.model,
    });

    return chunks.length;
  },
};
