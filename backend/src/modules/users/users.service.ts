import { Prisma } from '@prisma/client';
import { prisma } from '../../database/prisma';
import { NotFoundError } from '../../utils/errors';

export const usersService = {
  async getProfile(userId: string, workspaceId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true,
        settings: true,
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
      ...user,
      workspace,
    };
  },

  async updateProfile(userId: string, name: string) {
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { name },
      select: {
        id: true,
        name: true,
        email: true,
        updatedAt: true,
      },
    });
    return updated;
  },

  async updatePreferences(
    userId: string,
    data: { theme?: string; preferences?: Record<string, unknown> }
  ) {
    const existing = await prisma.userSettings.findUnique({
      where: { userId },
    });

    const mergedPreferences = {
      ...((existing?.preferences as Record<string, unknown>) ?? {}),
      ...(data.preferences ?? {}),
    } as Prisma.InputJsonValue;

    const settings = await prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        theme: data.theme ?? 'light',
        preferences: mergedPreferences,
      },
      update: {
        ...(data.theme ? { theme: data.theme } : {}),
        ...(data.preferences ? { preferences: mergedPreferences } : {}),
      },
    });

    return settings;
  },
};
