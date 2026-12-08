import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { prisma } from '../database/prisma';
import { UnauthorizedError } from '../utils/errors';

export const AUTH_COOKIE_NAME = 'docmind_token';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  workspaceId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthUser;
    }
  }
}

interface JwtPayload {
  sub: string;
  email: string;
  workspaceId: string;
}

/**
 * Verifies the HTTP-only JWT cookie and ensures the user and workspace membership exist.
 * All protected routes rely on req.user for strict user/workspace isolation.
 */
export async function requireAuth(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  try {
    const token = req.cookies?.[AUTH_COOKIE_NAME];
    if (!token || typeof token !== 'string') {
      return next(new UnauthorizedError('Authentication required'));
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    if (!decoded?.sub || !decoded?.workspaceId) {
      return next(new UnauthorizedError('Invalid session token'));
    }

    const membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: decoded.workspaceId,
          userId: decoded.sub,
        },
      },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
      },
    });

    if (!membership) {
      return next(new UnauthorizedError('Session is no longer valid'));
    }

    req.user = {
      id: membership.user.id,
      email: membership.user.email,
      name: membership.user.name,
      workspaceId: membership.workspaceId,
    };

    return next();
  } catch {
    return next(new UnauthorizedError('Session expired or invalid'));
  }
}
