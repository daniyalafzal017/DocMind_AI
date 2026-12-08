import { z } from 'zod';

export const createConversationSchema = z.object({
  title: z.string().trim().max(150).optional(),
  selectedDocumentIds: z.array(z.string().uuid()).optional(),
});

export const updateConversationSchema = z.object({
  title: z.string().trim().min(1).max(150),
});

export const sendMessageSchema = z.object({
  content: z
    .string()
    .trim()
    .min(1, 'Message cannot be empty')
    .max(8000, 'Message is too long'),
  documentIds: z.array(z.string().uuid()).optional(),
  mode: z.enum(['documents_only', 'hybrid']).optional().default('documents_only'),
  skipUserSave: z.boolean().optional().default(false),
});

export const messageFeedbackSchema = z.object({
  feedback: z.enum(['up', 'down']).nullable(),
});
