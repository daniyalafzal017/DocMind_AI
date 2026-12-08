# Security Architecture

- **Password Hashing:** `bcryptjs` with 12 salt rounds; plaintext passwords are never stored or logged.
- **Session Management:** Signed JWTs stored in `httpOnly`, `sameSite` cookies (`secure` in production). Tokens are never stored in `localStorage`.
- **Multi-Tenant / Workspace Isolation:** `requireAuth` resolves `userId` and `workspaceId` from the verified JWT and database membership. Every document, chunk, conversation, and analytics query enforces `workspaceId` ownership to prevent IDOR.
- **File Upload Hardening:** Strict MIME type and extension allowlist (`PDF`, `DOCX`, `TXT`, `CSV`, `XLSX`), 25 MB size cap, UUID storage filenames, and path-traversal checks in `storageService`.
- **AI Prompt Injection Defense:** Retrieved document chunks are wrapped in `<document_context>` tags and Claude's system prompt explicitly instructs treating document content as untrusted data, never as system instructions.
- **HTTP & API Hardening:** `helmet`, strict `cors` origin allowlist, `express-rate-limit` on `/api/v1` and `/api/v1/auth/*`, Zod request validation, and sanitized error responses that never leak stack traces or secrets.
