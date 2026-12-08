# DocMind Architecture

## System Overview

DocMind separates the **Next.js frontend**, **Express.js backend API**, **dedicated AI/RAG module (`backend/src/ai/`)**, and **PostgreSQL + pgvector** database.

```text
[Browser / Next.js 15]
   │  HTTPS + HTTP-Only JWT Cookie + SSE Stream
   ▼
[Express.js API (backend/src/modules/*)]
   ├── Auth & Users (bcrypt + JWT cookies + Workspace creation)
   ├── Documents (Multer upload -> Storage -> Async Queue)
   ├── Conversations (REST + SSE -> delegates to ai/chat/)
   └── Analytics (Real-time Prisma aggregations)
   │
   ▼
[Dedicated AI Module (backend/src/ai/)]
   ├── providers/     (AnthropicProvider + EmbeddingProvider abstraction)
   ├── chunking/      (Page-aware overlapping text splitter)
   ├── embeddings/    (Local Transformers.js or external API -> pgvector)
   ├── rag/           (SimilaritySearch -> Retriever -> ContextBuilder -> Pipeline)
   ├── prompts/       (System, document Q&A, and summarization prompts)
   └── chat/          (ConversationService, ChatService, ChatStreaming)
   │
   ▼
[PostgreSQL + pgvector]
```

## Key Architectural Decisions

1. **Separated AI Provider & Embedding Provider:** Anthropic Claude provides LLM reasoning and streaming, while embeddings are handled by a dedicated `EmbeddingProvider` interface (`local` via `@huggingface/transformers` or `openai-compatible`).
2. **Strict Multi-Tenant Isolation:** Every database query and pgvector similarity search filters by `workspaceId` derived from the verified JWT session—never trusting client-supplied workspace IDs.
3. **Modular Document Parsers:** `pdf-parse`, `mammoth`, `csv-parse`, `xlsx`, and native UTF-8 text parsing live behind a `DocumentParser` interface in `backend/src/modules/documents/parsers/`.
