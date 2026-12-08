import { z } from 'zod';

export const updateDocumentSchema = z.object({
  originalName: z
    .string()
    .trim()
    .min(1, 'Document name is required')
    .max(255, 'Document name is too long'),
});
