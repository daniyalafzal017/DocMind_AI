import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { env } from '../../config/env';
import { prisma } from '../../database/prisma';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from '../../utils/errors';
import { logger } from '../../utils/logger';

const SALT_ROUNDS = 12;

export interface AuthTokenResult {
  token: string;
  maxAgeMs: number;
  user: {
    id: string;
    name: string;
    email: string;
    workspaceId: string;
    workspaceName: string;
    theme: string;
  };
}

function signJwt(payload: { sub: string; email: string; workspaceId: string }, expiresIn: string) {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: expiresIn as jwt.SignOptions['expiresIn'],
  });
}

export const authService = {
  /**
   * Registers a new user, creates their default personal workspace,
   * assigns OWNER membership, and initializes user settings in a single transaction.
   */
  async register(input: {
    name: string;
    email: string;
    password: string;
  }): Promise<AuthTokenResult> {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
        },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: `${input.name.split(' ')[0]}'s Workspace`,
          ownerId: user.id,
        },
      });

      await tx.workspaceMember.create({
        data: {
          workspaceId: workspace.id,
          userId: user.id,
          role: 'OWNER',
        },
      });

      const settings = await tx.userSettings.create({
        data: {
          userId: user.id,
          theme: 'light',
          preferences: {
            chatMode: 'documents_only',
            streamResponses: true,
          },
        },
      });

      return { user, workspace, settings };
    });

    const token = signJwt(
      {
        sub: created.user.id,
        email: created.user.email,
        workspaceId: created.workspace.id,
      },
      env.JWT_EXPIRES_IN
    );

    return {
      token,
      maxAgeMs: 7 * 24 * 60 * 60 * 1000,
      user: {
        id: created.user.id,
        name: created.user.name,
        email: created.user.email,
        workspaceId: created.workspace.id,
        workspaceName: created.workspace.name,
        theme: created.settings.theme,
      },
    };
  },

  /**
   * Authenticates a user with email and password, returning a signed JWT.
   */
  async login(input: {
    email: string;
    password: string;
    rememberMe?: boolean;
  }): Promise<AuthTokenResult> {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
      include: {
        memberships: {
          include: {
            workspace: true,
          },
          orderBy: { createdAt: 'asc' },
          take: 1,
        },
        settings: true,
      },
    });

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const primaryMembership = user.memberships[0];
    if (!primaryMembership) {
      throw new UnauthorizedError('No workspace associated with this account');
    }

    const expiresIn = input.rememberMe ? '30d' : env.JWT_EXPIRES_IN;
    const maxAgeMs = input.rememberMe
      ? 30 * 24 * 60 * 60 * 1000
      : 7 * 24 * 60 * 60 * 1000;

    const token = signJwt(
      {
        sub: user.id,
        email: user.email,
        workspaceId: primaryMembership.workspaceId,
      },
      expiresIn
    );

    return {
      token,
      maxAgeMs,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        workspaceId: primaryMembership.workspaceId,
        workspaceName: primaryMembership.workspace.name,
        theme: user.settings?.theme ?? 'light',
      },
    };
  },

  /**
   * Returns the authenticated user's profile and active workspace.
   */
  async getMe(userId: string, workspaceId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
        createdAt: true,
        settings: {
          select: {
            theme: true,
            preferences: true,
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: { id: true, name: true },
    });

    return {
      id: user.id,
      name: user.name,
      email: user.email,
      emailVerifiedAt: user.emailVerifiedAt,
      createdAt: user.createdAt,
      workspaceId,
      workspaceName: workspace?.name ?? 'Workspace',
      theme: user.settings?.theme ?? 'light',
      preferences: user.settings?.preferences ?? {},
    };
  },

  /**
   * Generates a time-limited password reset token and stores its SHA-256 hash.
   * Always returns a generic success message to prevent email enumeration.
   */
  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true },
    });

    if (!user) {
      return {
        message: 'If an account exists with that email, a password reset link has been sent.',
      };
    }

    const rawToken = crypto.randomBytes(32).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // In production, integrate an email provider (e.g., Resend / SendGrid).
    // In development, log a masked notice without leaking secrets in responses.
    if (env.NODE_ENV === 'development') {
      logger.info('Password reset token generated for development testing', {
        email: user.email,
        resetUrl: `${env.FRONTEND_URL}/reset-password?token=${rawToken}`,
      });
    }

    return {
      message: 'If an account exists with that email, a password reset link has been sent.',
    };
  },

  /**
   * Validates a password reset token and updates the user's password hash.
   */
  async resetPassword(token: string, newPassword: string) {
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!resetRecord || resetRecord.usedAt || resetRecord.expiresAt < new Date()) {
      throw new BadRequestError('Password reset token is invalid or has expired');
    }

    const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetRecord.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetRecord.id },
        data: { usedAt: new Date() },
      }),
    ]);

    return {
      message: 'Your password has been reset successfully. You may now sign in.',
    };
  },
};
