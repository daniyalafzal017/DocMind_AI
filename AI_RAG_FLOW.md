# AI & RAG Flow

## 1. Ingestion & Indexing Pipeline
1. **Upload & Validation:** Multer receives files (max 25 MB), validates MIME type & extension (`.pdf`, `.docx`, `.txt`, `.csv`, `.xlsx`), computes SHA-256 content hash for duplicate detection, and stores the file via `storageService`.
2. **Modular Text Extraction:** `parserFactory` selects the format parser (`pdfParser`, `docxParser`, `txtParser`, `csvParser`, `xlsxParser`), extracting text while preserving page numbers and metadata.
3. **Chunking:** `chunkingService` normalizes text and splits pages into overlapping chunks (`CHUNK_SIZE=1000`, `CHUNK_OVERLAP=200`) preferring sentence/paragraph boundaries.
4. **Embedding Generation:** `embeddingService` uses the configured `EmbeddingProvider` (`local` via `@huggingface/transformers` `Xenova/bge-m3` 1024-dim, or `openai-compatible`). Anthropic Claude is **not** used for embeddings.
5. **Vector Storage:** `embeddingProcessor` inserts chunks and vectors into PostgreSQL `DocumentChunk` with `pgvector`.

## 2. Retrieval & Generation Pipeline
1. **Query Embedding:** The user's question is embedded using the same `EmbeddingProvider`.
2. **Workspace-Scoped Vector Search:** `similaritySearch` executes a `pgvector` cosine distance query (`<=>`) filtered strictly by `workspaceId`, `status = 'INDEXED'`, optional `documentIds`, `RAG_SIMILARITY_THRESHOLD`, and `RAG_TOP_K`.
3. **Context & Citation Building:** `contextBuilder` packs top chunks within a token budget; `citationBuilder` constructs deduplicated source citations.
4. **Claude Streaming:** `AnthropicProvider` streams the response over SSE (`sources`, `token`, `done` events) while `conversationService` persists messages and citations.
