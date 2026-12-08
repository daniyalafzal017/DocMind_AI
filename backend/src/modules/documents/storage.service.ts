import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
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
    mimeType?: string;
  }): Promise<string>;
  read(storageKey: string): Promise<Buffer>;
  delete(storageKey: string): Promise<void>;
}

/**
 * Local filesystem storage with strict path traversal protection.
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

/**
 * S3-compatible storage provider wired for Neon Object Storage.
 * Uses path-style addressing (`forcePathStyle: true`) and SigV4 credentials.
 */
class S3StorageProvider implements StorageProvider {
  private readonly client: S3Client;
  private readonly bucket: string;

  constructor() {
    const endpoint = env.AWS_ENDPOINT_URL_S3 || env.STORAGE_ENDPOINT;
    const accessKeyId = env.AWS_ACCESS_KEY_ID || env.STORAGE_ACCESS_KEY;
    const secretAccessKey =
      env.AWS_SECRET_ACCESS_KEY || env.STORAGE_SECRET_KEY;

    this.bucket = env.STORAGE_BUCKET || 'uploads';
    this.client = new S3Client({
      region: env.AWS_REGION || 'us-east-2',
      endpoint: endpoint || undefined,
      forcePathStyle: true,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async save(params: {
    workspaceId: string;
    originalName: string;
    buffer: Buffer;
    mimeType?: string;
  }): Promise<string> {
    const ext = path.extname(params.originalName).toLowerCase();
    const key = `${params.workspaceId}/${uuidv4()}${ext}`;

    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: params.buffer,
        ContentType: params.mimeType || 'application/octet-stream',
      })
    );

    return key;
  }

  async read(storageKey: string): Promise<Buffer> {
    const res = await this.client.send(
      new GetObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
      })
    );

    if (!res.Body) {
      throw new AppError('Stored object is empty', 404, 'OBJECT_NOT_FOUND');
    }

    const bytes = await res.Body.transformToByteArray();
    return Buffer.from(bytes);
  }

  async delete(storageKey: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: storageKey,
      })
    );
  }
}

const useS3 =
  env.STORAGE_PROVIDER === 's3' ||
  Boolean(env.AWS_ENDPOINT_URL_S3 && env.AWS_ACCESS_KEY_ID);

export const storageService: StorageProvider = useS3
  ? new S3StorageProvider()
  : new LocalStorageProvider(env.STORAGE_LOCAL_PATH);
