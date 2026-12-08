import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { analyticsService } from './analytics.service';

export const analyticsController = {
  async overview(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getOverview(
        req.user!.workspaceId,
        req.user!.id
      );
      return sendSuccess(res, data);
    } catch (error) {
      return next(error);
    }
  },

  async documents(req: Request, res: Response, next: NextFunction) {
    try {
      const data = await analyticsService.getDocumentsBreakdown(
        req.user!.workspaceId
      );
      return sendSuccess(res, data);
    } catch (error) {
      return next(error);
    }
  },

  async activity(req: Request, res: Response, next: NextFunction) {
    try {
      const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 90);
      const activity = await analyticsService.getActivity(
        req.user!.workspaceId,
        req.user!.id,
        days
      );
      return sendSuccess(res, { activity });
    } catch (error) {
      return next(error);
    }
  },
};
