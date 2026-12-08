import { NextFunction, Request, Response } from 'express';
import { env } from '../../config/env';
import { AUTH_COOKIE_NAME } from '../../middleware/auth.middleware';
import { sendSuccess } from '../../utils/response';
import { authService } from './auth.service';

function setAuthCookie(res: Response, token: string, maxAgeMs: number) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: maxAgeMs,
    path: '/',
  });
}

export const authController = {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);
      setAuthCookie(res, result.token, result.maxAgeMs);
      return sendSuccess(
        res,
        { user: result.user },
        'Account created successfully',
        201
      );
    } catch (error) {
      return next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      setAuthCookie(res, result.token, result.maxAgeMs);
      return sendSuccess(res, { user: result.user }, 'Signed in successfully');
    } catch (error) {
      return next(error);
    }
  },

  async logout(_req: Request, res: Response) {
    res.clearCookie(AUTH_COOKIE_NAME, {
      httpOnly: true,
      secure: env.NODE_ENV === 'production',
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      path: '/',
    });
    return sendSuccess(res, null, 'Signed out successfully');
  },

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getMe(req.user!.id, req.user!.workspaceId);
      return sendSuccess(res, { user });
    } catch (error) {
      return next(error);
    }
  },

  async forgotPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.forgotPassword(req.body.email);
      return sendSuccess(res, result);
    } catch (error) {
      return next(error);
    }
  },

  async resetPassword(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resetPassword(
        req.body.token,
        req.body.password
      );
      return sendSuccess(res, result);
    } catch (error) {
      return next(error);
    }
  },
};
