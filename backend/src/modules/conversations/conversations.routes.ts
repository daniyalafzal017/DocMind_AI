import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { conversationsController } from './conversations.controller';
import {
  createConversationSchema,
  messageFeedbackSchema,
  sendMessageSchema,
  updateConversationSchema,
} from './conversations.validator';

const router = Router();

router.use(requireAuth);

router.post(
  '/conversations',
  validate(createConversationSchema),
  conversationsController.create
);
router.get('/conversations', conversationsController.list);
router.get('/conversations/:id', conversationsController.getById);
router.patch(
  '/conversations/:id',
  validate(updateConversationSchema),
  conversationsController.update
);
router.delete('/conversations/:id', conversationsController.remove);
router.get('/conversations/:id/messages', conversationsController.getMessages);
router.post(
  '/conversations/:id/messages',
  validate(sendMessageSchema),
  conversationsController.sendMessage
);
router.post(
  '/conversations/:id/stream',
  validate(sendMessageSchema),
  conversationsController.streamMessage
);
router.patch(
  '/conversations/:id/messages/:messageId/feedback',
  validate(messageFeedbackSchema),
  conversationsController.setFeedback
);

export const conversationsRoutes = router;
