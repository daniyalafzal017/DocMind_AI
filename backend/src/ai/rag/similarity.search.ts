import { Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';
import { RetrievedChunk } from '../types/ai.types';

interface RawSimilarityRow {
  id: string;
  documentId: string;
  documentName: string;
  chunkIndex: number;
  content: string;
  pageNumber: number | null;
  similarity: number;
  metadata: Record<string, unknown> | null;
}

/**
 * Performs pgvector cosine similarity search over indexed document chunks.
 * Strict workspaceId and INDEXED document status filters prevent cross-tenant leakage.
 */
export const similaritySearch = {
  async search(params: {
    workspaceId: string;
    queryEmbedding: number[];
    topK: number;
    similarityThreshold: number;
    documentIds?: string[];
  }): Promise<RetrievedChunk[]> {
    const vectorLiteral = `[${params.queryEmbedding.join(',')}]`;
    const hasDocFilter =
      Array.isArray(params.documentIds) && params.documentIds.length > 0;

    const rows = hasDocFilter
      ? await prisma.$queryRaw<RawSimilarityRow[]>(Prisma.sql`
          SELECT
            dc."id",
            dc."documentId",
            d."originalName" AS "documentName",
            dc."chunkIndex",
            dc."content",
            dc."pageNumber",
            dc."metadata",
            (1 - (dc."embedding" <=> ${vectorLiteral}::vector))::float AS "similarity"
          FROM "DocumentChunk" dc
          INNER JOIN "Document" d ON d."id" = dc."documentId"
          WHERE dc."workspaceId" = ${params.workspaceId}
            AND d."workspaceId" = ${params.workspaceId}
            AND d."status" = 'INDEXED'
            AND dc."embedding" IS NOT NULL
            AND dc."documentId" = ANY(${params.documentIds!}::text[])
            AND (1 - (dc."embedding" <=> ${vectorLiteral}::vector)) >= ${params.similarityThreshold}
          ORDER BY dc."embedding" <=> ${vectorLiteral}::vector ASC
          LIMIT ${params.topK}
        `)
      : await prisma.$queryRaw<RawSimilarityRow[]>(Prisma.sql`
          SELECT
            dc."id",
            dc."documentId",
            d."originalName" AS "documentName",
            dc."chunkIndex",
            dc."content",
            dc."pageNumber",
            dc."metadata",
            (1 - (dc."embedding" <=> ${vectorLiteral}::vector))::float AS "similarity"
          FROM "DocumentChunk" dc
          INNER JOIN "Document" d ON d."id" = dc."documentId"
          WHERE dc."workspaceId" = ${params.workspaceId}
            AND d."workspaceId" = ${params.workspaceId}
            AND d."status" = 'INDEXED'
            AND dc."embedding" IS NOT NULL
            AND (1 - (dc."embedding" <=> ${vectorLiteral}::vector)) >= ${params.similarityThreshold}
          ORDER BY dc."embedding" <=> ${vectorLiteral}::vector ASC
          LIMIT ${params.topK}
        `);

    return rows.map((row) => ({
      id: row.id,
      documentId: row.documentId,
      documentName: row.documentName,
      chunkIndex: row.chunkIndex,
      content: row.content,
      pageNumber: row.pageNumber,
      similarity: Number(row.similarity),
      metadata: row.metadata,
    }));
  },
};
