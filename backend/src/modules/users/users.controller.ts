import { NextFunction, Request, Response } from 'express';
import { sendSuccess } from '../../utils/response';
import { usersService } from './users.service';

export const usersController = {
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = await usersService.getProfile(
        req.user!.id,
        req.user!.workspaceId
      );
      return sendSuccess(res, { profile });
    } catch (error) {
      return next(error);
    }
  },

  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.updateProfile(req.user!.id, req.body.name);
      return sendSuccess(res, { user }, 'Profile updated successfully');
    } catch (error) {
      return next(error);
    }
  },

  async updatePreferences(req: Request, res: Response, next: NextFunction) {
    try {
      const settings = await usersService.updatePreferences(req.user!.id, req.body);
      return sendSuccess(res, { settings }, 'Preferences saved');
    } catch (error) {
      return next(error);
    }
  },
};
