import { Router } from 'express';
import { analyticsRoutes } from '../modules/analytics/analytics.routes';
import { authRoutes } from '../modules/auth/auth.routes';
import { conversationsRoutes } from '../modules/conversations/conversations.routes';
import { documentsRoutes } from '../modules/documents/documents.routes';
import { usersRoutes } from '../modules/users/users.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/documents', documentsRoutes);
router.use('/chat', conversationsRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/users', usersRoutes);

export const apiV1Routes = router;
