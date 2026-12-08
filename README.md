# Dareem DocMind AI

> **Your Documents. Your Knowledge. One AI Assistant.**

DocMind is an AI-powered Document Intelligence & Retrieval-Augmented Generation (RAG) SaaS platform built by **Dareem**. Users can register, upload documents (PDF, DOCX, TXT, CSV, XLSX), and interact with an AI assistant powered by Anthropic Claude that retrieves relevant passages from their own knowledge base and provides cited answers.

## Tech Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, TanStack Query, Zustand, React Hook Form, Zod, Recharts, next-themes, Sonner
- **Backend:** Node.js, Express.js, TypeScript, Prisma ORM, PostgreSQL + `pgvector`, Multer, Zod, JWT (HTTP-only cookies), bcryptjs, Helmet, express-rate-limit
- **AI & Embeddings:** Anthropic Claude (`@anthropic-ai/sdk`) for LLM generation & SSE streaming + `@huggingface/transformers` (local `Xenova/all-MiniLM-L6-v2`) or OpenAI-compatible provider for embeddings

## Project Structure

```text
DocMind/
├── frontend/                 # Next.js App Router application
│   └── src/
│       ├── app/              # (marketing), (auth), (dashboard) routes
│       ├── components/       # UI, layout, documents, chat, common
│       ├── hooks/            # useAuth
│       ├── services/         # API client
│       ├── stores/           # Zustand UI store
│       └── types/            # Shared TypeScript interfaces
├── backend/                  # Express + TypeScript REST & SSE API
│   ├── prisma/               # Prisma schema & pgvector SQL index
│   └── src/
│       ├── ai/               # Dedicated AI, RAG, embeddings, chunking & prompts
│       ├── modules/          # auth, users, documents, conversations, analytics
│       ├── queues/           # Async document processing pipeline
│       ├── middleware/       # Auth, validation, rate limiting, error handling
│       └── config/           # Environment validation
├── docker-compose.yml        # Local PostgreSQL 16 + pgvector
└── *.md                      # Architecture, API, RAG, Security & Deployment docs
```

## Quick Start

### 1. Start PostgreSQL with pgvector

```bash
docker compose up -d postgres
```

### 2. Configure & Run Backend

```bash
cd backend
cp .env.example .env
# Add your ANTHROPIC_API_KEY in backend/.env
npm install
npx prisma generate
npx prisma db push
# Enable pgvector extension & HNSW index:
psql "$DATABASE_URL" -f prisma/pgvector-index.sql
npm run dev
```

### 3. Configure & Run Frontend

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000`.

## Running Tests

```bash
cd backend && npm test
cd frontend && npm test
```
