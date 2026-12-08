import { NextFunction, Request, Response } from 'express';
import { chatService } from '../../ai/chat/chat.service';
import { chatStreaming } from '../../ai/chat/chat.streaming';
import { conversationService } from '../../ai/chat/conversation.service';
import { sendPaginated, sendSuccess } from '../../utils/response';

export const conversationsController = {
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await conversationService.create({
        workspaceId: req.user!.workspaceId,
        userId: req.user!.id,
        title: req.body.title,
        selectedDocumentIds: req.body.selectedDocumentIds,
      });
      return sendSuccess(res, { conversation }, 'Conversation created', 201);
    } catch (error) {
      return next(error);
    }
  },

  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(Number(req.query.page) || 1, 1);
      const limit = Math.min(Math.max(Number(req.query.limit) || 30, 1), 100);
      const result = await conversationService.list(
        req.user!.workspaceId,
        req.user!.id,
        page,
        limit
      );
      return sendPaginated(res, result.items, result.pagination);
    } catch (error) {
      return next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await conversationService.getById(
        String(req.params.id),
        req.user!.workspaceId,
        req.user!.id
      );
      return sendSuccess(res, { conversation });
    } catch (error) {
      return next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await conversationService.updateTitle(
        String(req.params.id),
        req.user!.workspaceId,
        req.user!.id,
        req.body.title
      );
      return sendSuccess(res, { conversation });
    } catch (error) {
      return next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      await conversationService.remove(
        String(req.params.id),
        req.user!.workspaceId,
        req.user!.id
      );
      return sendSuccess(res, null, 'Conversation deleted');
    } catch (error) {
      return next(error);
    }
  },

  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const conversation = await conversationService.getById(
        String(req.params.id),
        req.user!.workspaceId,
        req.user!.id
      );
      return sendSuccess(res, { messages: conversation.messages });
    } catch (error) {
      return next(error);
    }
  },

  async sendMessage(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await chatService.sendMessage({
        conversationId: String(req.params.id),
        workspaceId: req.user!.workspaceId,
        userId: req.user!.id,
        content: req.body.content,
        documentIds: req.body.documentIds,
        mode: req.body.mode,
      });
      return sendSuccess(res, result, undefined, 201);
    } catch (error) {
      return next(error);
    }
  },

  async streamMessage(req: Request, res: Response, next: NextFunction) {
    const abortController = new AbortController();
    req.on('close', () => {
      if (!res.writableEnded) {
        abortController.abort();
      }
    });

    try {
      await chatStreaming.streamResponse({
        res,
        conversationId: String(req.params.id),
        workspaceId: req.user!.workspaceId,
        userId: req.user!.id,
        content: req.body.content,
        documentIds: req.body.documentIds,
        mode: req.body.mode,
        skipUserSave: req.body.skipUserSave,
        signal: abortController.signal,
      });
    } catch (error) {
      if (!res.headersSent) {
        return next(error);
      }
      res.end();
    }
  },

  async setFeedback(req: Request, res: Response, next: NextFunction) {
    try {
      const message = await conversationService.updateFeedback({
        conversationId: String(req.params.id),
        messageId: String(req.params.messageId),
        workspaceId: req.user!.workspaceId,
        userId: req.user!.id,
        feedback: req.body.feedback,
      });
      return sendSuccess(res, { message });
    } catch (error) {
      return next(error);
    }
  },
};
