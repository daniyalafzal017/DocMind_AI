# Database Schema

DocMind uses **PostgreSQL** with the **`pgvector`** extension, managed via **Prisma ORM** (`backend/prisma/schema.prisma`).

## Core Models

- **`User`**: `id`, `name`, `email` (unique), `passwordHash`, `emailVerifiedAt`, `createdAt`, `updatedAt`
- **`PasswordResetToken`**: `id`, `userId`, `tokenHash` (unique), `expiresAt`, `usedAt`
- **`Workspace`**: `id`, `name`, `ownerId`
- **`WorkspaceMember`**: `id`, `workspaceId`, `userId`, `role` (`OWNER` | `ADMIN` | `MEMBER`), unique `(workspaceId, userId)`
- **`Document`**: `id`, `workspaceId`, `uploadedBy`, `originalName`, `storageKey`, `mimeType`, `fileSize`, `contentHash`, `status` (`UPLOADED` | `PENDING` | `PROCESSING` | `INDEXED` | `FAILED` | `DELETED`), `pageCount`, `extractedTextMetadata`, `processingProgress`, `processingError`
- **`DocumentChunk`**: `id`, `documentId`, `workspaceId`, `chunkIndex`, `content`, `embedding` (`vector(1024)`), `embeddingModel`, `embeddingVersion`, `pageNumber`, `metadata`
- **`Conversation`**: `id`, `workspaceId`, `userId`, `title`, `selectedDocumentIds`
- **`Message`**: `id`, `conversationId`, `role` (`USER` | `ASSISTANT` | `SYSTEM`), `content`, `sources` (JSON citations), `tokenUsage`, `feedback` (`up` | `down`)
- **`ProcessingJob`**: `id`, `documentId`, `status`, `attempts`, `error`, `startedAt`, `completedAt`
- **`UserSettings`**: `id`, `userId` (unique), `theme`, `preferences`

## Vector Index Setup
Run `backend/prisma/pgvector-index.sql` after `prisma db push` or `prisma migrate deploy` to enable `vector` and create the HNSW cosine similarity index on `DocumentChunk.embedding`.
