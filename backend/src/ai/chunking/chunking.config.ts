import { env } from '../../config/env';

export interface ChunkingOptions {
  chunkSize: number;
  chunkOverlap: number;
  minChunkSize: number;
}

export const defaultChunkingConfig: ChunkingOptions = {
  chunkSize: env.CHUNK_SIZE,
  chunkOverlap: env.CHUNK_OVERLAP,
  minChunkSize: 50,
};
