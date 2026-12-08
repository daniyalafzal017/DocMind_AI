import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  DATABASE_URL_UNPOOLED: z.string().optional().default(''),

  // LLM Provider Configuration (gemini, neon-gateway, or anthropic - never exposed to frontend)
  LLM_PROVIDER: z.enum(['gemini', 'neon-gateway', 'anthropic']).default('gemini'),
  GEMINI_API_KEY: z.string().optional().default(''),
  GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
  NEON_AI_GATEWAY_BASE_URL: z.string().optional().default(''),
  NEON_AI_GATEWAY_TOKEN: z.string().optional().default(''),
  NEON_AI_GATEWAY_MODEL: z.string().default('gemini-2.5-flash'),
  ANTHROPIC_API_KEY: z.string().optional().default(''),
  ANTHROPIC_MODEL: z.string().default('claude-3-5-sonnet-latest'),

  // Embedding Provider (gemini = 0MB RAM cloud, local = Transformers.js, or openai-compatible)
  EMBEDDING_PROVIDER: z.enum(['local', 'gemini', 'openai-compatible']).default('gemini'),
  EMBEDDING_MODEL: z.string().default('gemini-embedding-001'),
  EMBEDDING_DIMENSIONS: z.coerce.number().int().positive().default(1024),
  EMBEDDING_API_KEY: z.string().optional().default(''),
  EMBEDDING_API_URL: z.string().optional().default(''),

  // Auth & Security
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  COOKIE_SECRET: z.string().min(16, 'COOKIE_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  // CORS
  FRONTEND_URL: z.string().default('http://localhost:3000'),

  // Storage
  STORAGE_PROVIDER: z.enum(['local', 's3']).default('local'),
  STORAGE_LOCAL_PATH: z.string().default('./uploads'),
  STORAGE_BUCKET: z.string().optional().default('uploads'),
  STORAGE_ACCESS_KEY: z.string().optional().default(''),
  STORAGE_SECRET_KEY: z.string().optional().default(''),
  STORAGE_ENDPOINT: z.string().optional().default(''),
  AWS_ACCESS_KEY_ID: z.string().optional().default(''),
  AWS_SECRET_ACCESS_KEY: z.string().optional().default(''),
  AWS_ENDPOINT_URL_S3: z.string().optional().default(''),
  AWS_REGION: z.string().optional().default('us-east-2'),
  MAX_FILE_SIZE: z.coerce.number().int().positive().default(26214400), // 25 MB

  // Neon Platform Services
  NEON_BRANCH: z.string().optional().default(''),
  NEON_BRANCH_ID: z.string().optional().default(''),
  NEON_AUTH_BASE_URL: z.string().optional().default(''),
  NEON_AUTH_JWKS_URL: z.string().optional().default(''),
  NEON_REALTIME_URL: z.string().optional().default(''),
  NEON_REALTIME_SECRET: z.string().optional().default(''),
  NEON_FUNCTION_HOST_SUFFIX: z.string().optional().default(''),

  // RAG Tuning
  CHUNK_SIZE: z.coerce.number().int().positive().default(1000),
  CHUNK_OVERLAP: z.coerce.number().int().nonnegative().default(200),
  RAG_TOP_K: z.coerce.number().int().positive().default(6),
  RAG_SIMILARITY_THRESHOLD: z.coerce.number().min(0).max(1).default(0.25),

  // Docling OCR Configuration
  OCR_PROVIDER: z.enum(['docling', 'none']).default('docling'),
  DOCLING_OCR_MODE: z.enum(['auto', 'always', 'off']).default('auto'),
  DOCLING_SERVE_URL: z.string().optional().default(''),
  DOCLING_PYTHON_PATH: z.string().default('python'),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Invalid environment configuration:');
    for (const issue of parsed.error.issues) {
      console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
    }
    if (process.env.NODE_ENV !== 'test') {
      process.exit(1);
    }
    throw new Error('Invalid environment configuration');
  }
  return parsed.data;
}

export const env = loadEnv();
export type Env = z.infer<typeof envSchema>;
