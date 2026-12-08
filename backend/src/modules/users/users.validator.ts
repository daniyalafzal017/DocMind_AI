import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be under 100 characters'),
});

export const updatePreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  preferences: z
    .object({
      chatMode: z.enum(['documents_only', 'hybrid']).optional(),
      streamResponses: z.boolean().optional(),
      defaultTopK: z.number().int().min(1).max(20).optional(),
    })
    .optional(),
});
