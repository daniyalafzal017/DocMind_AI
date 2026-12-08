# DocMind API Documentation

Base URL: `/api/v1`  
Authentication: HTTP-only cookie (`docmind_token`) set on login/register.

## Health
- `GET /health` — Service health status.

## Authentication (`/api/v1/auth`)
- `POST /auth/register` — `{ name, email, password, confirmPassword }`
- `POST /auth/login` — `{ email, password, rememberMe? }`
- `POST /auth/logout` — Clears session cookie
- `GET /api/v1/auth/me` — Returns current authenticated user & workspace
- `POST /auth/forgot-password` — `{ email }`
- `POST /auth/reset-password` — `{ token, password, confirmPassword }`

## Documents (`/api/v1/documents`)
- `POST /documents/upload` — `multipart/form-data` (`files`, max 10 files, 25 MB each)
- `GET /documents` — Query params: `page`, `limit`, `status`, `search`
- `GET /documents/:id` — Document details & processing jobs
- `PATCH /documents/:id` — `{ originalName }`
- `DELETE /documents/:id` — Deletes chunks, document record, and stored file
- `POST /documents/:id/reprocess` — Re-queues extraction & embedding
- `GET /documents/:id/status` — Current status & progress percentage
- `GET /documents/:id/preview` — Extracted chunks (optional `?page=N`)
- `GET /documents/:id/download` — Downloads original file

## AI Assistant & Chat (`/api/v1/chat`)
- `POST /chat/conversations` — `{ title?, selectedDocumentIds? }`
- `GET /chat/conversations` — Paginated conversation list
- `GET /chat/conversations/:id` — Conversation with ordered messages
- `PATCH /chat/conversations/:id` — `{ title }`
- `DELETE /chat/conversations/:id` — Deletes conversation & messages
- `GET /chat/conversations/:id/messages` — Message list
- `POST /chat/conversations/:id/messages` — Synchronous RAG answer
- `POST /chat/conversations/:id/stream` — Server-Sent Events (`sources`, `token`, `done`, `error`)
- `PATCH /chat/conversations/:id/messages/:messageId/feedback` — `{ feedback: "up" | "down" | null }`

## Analytics (`/api/v1/analytics`)
- `GET /analytics/overview` — Workspace counts, storage, recent docs & conversations
- `GET /analytics/documents` — Breakdown by status & MIME type
- `GET /analytics/activity?days=14` — Daily question & upload counts

## Users (`/api/v1/users`)
- `GET /users/profile`
- `PATCH /users/profile` — `{ name }`
- `PATCH /users/preferences` — `{ theme?, preferences? }`
