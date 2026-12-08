import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../../config/env';
import { AppError } from '../../utils/errors';

export interface StorageProvider {
  save(params: {
    workspaceId: string;
    originalName: string;
    buffer: Buffer;
  }): Promise<string>;
  read(storageKey: string): Promise<Buffer>;
  delete(storageKey: string): Promise<void>;
}

/**
 * Local filesystem storage with strict path traversal protection.
 * For production deployments on stateless hosts, swap to an S3-compatible provider.
 */
class LocalStorageProvider implements StorageProvider {
  private readonly baseDir: string;

  constructor(baseDir: string) {
    this.baseDir = path.resolve(baseDir);
  }

  private resolveSafePath(storageKey: string): string {
    const resolved = path.resolve(this.baseDir, storageKey);
    if (!resolved.startsWith(this.baseDir + path.sep) && resolved !== this.baseDir) {
      throw new AppError('Invalid storage key', 400, 'INVALID_STORAGE_KEY');
    }
    return resolved;
  }

  async save(params: {
    workspaceId: string;
    originalName: string;
    buffer: Buffer;
  }): Promise<string> {
    const ext = path.extname(params.originalName).toLowerCase();
    const safeFilename = `${uuidv4()}${ext}`;
    const storageKey = path.join(params.workspaceId, safeFilename);
    const fullPath = this.resolveSafePath(storageKey);

    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, params.buffer);
    return storageKey;
  }

  async read(storageKey: string): Promise<Buffer> {
    const fullPath = this.resolveSafePath(storageKey);
    return fs.readFile(fullPath);
  }

  async delete(storageKey: string): Promise<void> {
    const fullPath = this.resolveSafePath(storageKey);
    try {
      await fs.unlink(fullPath);
    } catch (err) {
      if ((err as NodeJS.ErrnoException).code !== 'ENOENT') {
        throw err;
      }
    }
  }
}

export const storageService: StorageProvider = new LocalStorageProvider(
  env.STORAGE_LOCAL_PATH
);
