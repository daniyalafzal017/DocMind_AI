import { NextFunction, Request, Response } from 'express';
import { sendPaginated, sendSuccess } from '../../utils/response';
import { documentsRealtime } from './documents.realtime';
import { documentsService } from './documents.service';

export const documentsController = {
  async upload(req: Request, res: Response, next: NextFunction) {
    try {
      const files = (req.files as Express.Multer.File[]) ?? [];
      const documents = await documentsService.uploadFiles({
        workspaceId: req.user!.workspaceId,
        userId: req.user!.id,
        files,
      });
      return sendSuccess(
        res,
        { documents },
        `${documents.length} document(s) uploaded and queued for indexing`,
        201
      );
    } catch (error) {
      return next(error);
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(Number(req.query.page) || 1, 1);
      const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 100);
      const status =
        typeof req.query.status === 'string' && req.query.status
          ? req.query.status
          : undefined;
      const search =
        typeof req.query.search === 'string' && req.query.search.trim()
          ? req.query.search.trim()
          : undefined;

      const result = await documentsService.list({
        workspaceId: req.user!.workspaceId,
        page,
        limit,
        status,
        search,
      });
      return sendPaginated(res, result.items, result.pagination);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentsService.getById(
        String(req.params.id),
        req.user!.workspaceId
      );
      return sendSuccess(res, { document });
    } catch (error) {
      return next(error);
    }
  },

  async rename(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentsService.rename(
        String(req.params.id),
        req.user!.workspaceId,
        req.body.originalName
      );
      return sendSuccess(res, { document }, 'Document renamed');
    } catch (error) {
      return next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await documentsService.remove(
        String(req.params.id),
        req.user!.workspaceId
      );
      return sendSuccess(res, null, 'Document deleted');
    } catch (error) {
      return next(error);
    }
  },

  async reprocess(req: Request, res: Response, next: NextFunction) {
    try {
      const document = await documentsService.reprocess(
        String(req.params.id),
        req.user!.workspaceId
      );
      return sendSuccess(res, { document }, 'Document queued for reprocessing');
    } catch (error) {
      return next(error);
    }
  },

  async getStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const status = await documentsService.getStatus(
        String(req.params.id),
        req.user!.workspaceId
      );
      return sendSuccess(res, status);
    } catch (error) {
      return next(error);
    }
  },

  async getPreview(req: Request, res: Response, next: NextFunction) {
    try {
      const page = req.query.page ? Number(req.query.page) : undefined;
      const preview = await documentsService.getPreview(
        String(req.params.id),
        req.user!.workspaceId,
        page
      );
      return sendSuccess(res, preview);
    } catch (error) {
      return next(error);
    }
  },

  async download(req: Request, res: Response, next: NextFunction) {
    try {
      const file = await documentsService.downloadFile(
        String(req.params.id),
        req.user!.workspaceId
      );
      res.setHeader('Content-Type', file.mimeType);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${encodeURIComponent(file.originalName)}"`
      );
      return res.send(file.buffer);
    } catch (error) {
      return next(error);
    }
  },

  async liveQuery(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await documentsRealtime.sealWorkspaceDocuments(
        req.user!.workspaceId
      );
      return sendSuccess(res, {
        enabled: documentsRealtime.isEnabled(),
        ...(result ?? {}),
      });
    } catch (error) {
      return next(error);
    }
  },
};
