import { execFile } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { PageSegment } from '../../../ai/chunking/chunking.service';
import { env } from '../../../config/env';
import { logger } from '../../../utils/logger';
import { ParsedDocument } from './parser.types';

const execFileAsync = promisify(execFile);

/**
 * Docling OCR service.
 * Supports either a running Docling Serve HTTP endpoint (DOCLING_SERVE_URL)
 * or local Python Docling execution (backend/scripts/docling_ocr.py).
 */
export const doclingOcr = {
  async extract(buffer: Buffer, fileName: string): Promise<ParsedDocument> {
    if (env.DOCLING_SERVE_URL) {
      return this.extractViaServe(buffer, fileName);
    }
    return this.extractViaPython(buffer, fileName);
  },

  async extractViaServe(
    buffer: Buffer,
    fileName: string
  ): Promise<ParsedDocument> {
    const endpoint = `${env.DOCLING_SERVE_URL.replace(/\/+$/, '')}/v1alpha/convert/file`;
    const formData = new FormData();
    formData.append('files', new Blob([new Uint8Array(buffer)]), fileName);
    formData.append('do_ocr', 'true');
    formData.append('to_formats', 'md');

    const response = await fetch(endpoint, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      throw new Error(
        `Docling Serve returned HTTP ${response.status}: ${errText}`
      );
    }

    const json = (await response.json()) as {
      document?: { md_content?: string };
    };
    const md = json.document?.md_content?.trim() ?? '';

    const pages: PageSegment[] = md
      ? [{ pageNumber: 1, text: md, metadata: { sourceType: 'docling-ocr' } }]
      : [];

    return {
      pages,
      pageCount: pages.length || 1,
      metadata: {
        format: path.extname(fileName).replace('.', '') || 'ocr',
        ocrEngine: 'docling-serve',
      },
    };
  },

  async extractViaPython(
    buffer: Buffer,
    fileName: string
  ): Promise<ParsedDocument> {
    const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'docmind-docling-'));
    const safeName = path.basename(fileName) || 'document.pdf';
    const tempFile = path.join(tempDir, safeName);
    const scriptPath = path.resolve(process.cwd(), 'scripts', 'docling_ocr.py');

    try {
      await fs.writeFile(tempFile, buffer);

      const { stdout } = await execFileAsync(
        env.DOCLING_PYTHON_PATH,
        [scriptPath, tempFile],
        {
          timeout: 5 * 60 * 1000,
          maxBuffer: 25 * 1024 * 1024,
        }
      );

      const parsed = JSON.parse(stdout.trim()) as {
        error?: string;
        pageCount?: number;
        pages?: Array<{ pageNumber: number; text: string }>;
      };

      if (parsed.error) {
        throw new Error(parsed.error);
      }

      const pages: PageSegment[] = (parsed.pages ?? []).map((p) => ({
        pageNumber: p.pageNumber,
        text: p.text,
        metadata: { sourceType: 'docling-ocr', page: p.pageNumber },
      }));

      logger.info('Docling OCR extracted document', {
        fileName,
        pageCount: parsed.pageCount ?? pages.length,
      });

      return {
        pages,
        pageCount: parsed.pageCount ?? (pages.length || 1),
        metadata: {
          format: path.extname(fileName).replace('.', '') || 'ocr',
          ocrEngine: 'docling-python',
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Docling is not installed')) {
        throw new Error(msg);
      }
      throw new Error(
        `Docling OCR failed: ${msg}. Ensure \`pip install docling\` is installed or DOCLING_SERVE_URL is running.`
      );
    } finally {
      await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
    }
  },
};
