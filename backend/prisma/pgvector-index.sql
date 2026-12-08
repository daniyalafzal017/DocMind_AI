-- Enable pgvector extension and create HNSW cosine similarity index
-- Run after Prisma schema push/migration on PostgreSQL 15+ with pgvector installed.
CREATE EXTENSION IF NOT EXISTS vector;

CREATE INDEX IF NOT EXISTS "DocumentChunk_embedding_hnsw_idx"
  ON "DocumentChunk"
  USING hnsw ("embedding" vector_cosine_ops);
