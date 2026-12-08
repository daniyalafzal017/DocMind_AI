import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { analyticsController } from './analytics.controller';

const router = Router();

router.use(requireAuth);

router.get('/overview', analyticsController.overview);
router.get('/documents', analyticsController.documents);
router.get('/activity', analyticsController.activity);

export const analyticsRoutes = router;
