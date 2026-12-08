# Deployment Guide

DocMind is designed for independent frontend and backend deployment.

## 1. Managed Database (Neon or Supabase)
- Provision a PostgreSQL 15+ database with `pgvector` support.
- Run `npx prisma db push` (or `npx prisma migrate deploy`) from `backend/`.
- Execute `backend/prisma/pgvector-index.sql` to create the HNSW index.

## 2. Backend (Railway, Render, Fly.io, or Node.js VM)
- **Important:** Deploy the Express backend to a standard Node.js runtime (not Cloudflare Workers).
- Build command: `npm install && npx prisma generate && npm run build`
- Start command: `npm start`
- Required environment variables:
  - `NODE_ENV=production`
  - `DATABASE_URL`
  - `ANTHROPIC_API_KEY` (user-provided; Anthropic API usage is billed by Anthropic)
  - `ANTHROPIC_MODEL=claude-3-5-sonnet-latest`
  - `JWT_SECRET` & `COOKIE_SECRET` (32+ char random secrets)
  - `FRONTEND_URL` (your deployed Vercel URL for CORS)
  - `EMBEDDING_PROVIDER=local` (or `openai-compatible` with `EMBEDDING_API_KEY` if RAM is constrained)

## 3. Frontend (Vercel)
- Root directory: `frontend`
- Set `NEXT_PUBLIC_API_URL=https://your-backend-domain.com/api/v1`
- Set `NEXT_PUBLIC_APP_NAME=DocMind`

## Free-Tier & Infrastructure Limitations
- **Anthropic Claude API:** Not free; requires your own `ANTHROPIC_API_KEY` and is billed per token.
- **Local Embeddings (`Xenova/all-MiniLM-L6-v2`):** Requires ~300–500 MB RAM on the backend container; on very small 512 MB free-tier instances, consider setting `EMBEDDING_PROVIDER=openai-compatible`.
- **Local Disk Storage:** Ephemeral on PaaS hosts; configure an S3-compatible bucket for persistent production file storage.
