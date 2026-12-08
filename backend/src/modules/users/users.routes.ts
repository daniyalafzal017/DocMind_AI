import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { usersController } from './users.controller';
import {
  updatePreferencesSchema,
  updateProfileSchema,
} from './users.validator';

const router = Router();

router.use(requireAuth);

router.get('/profile', usersController.getProfile);
router.patch(
  '/profile',
  validate(updateProfileSchema),
  usersController.updateProfile
);
router.patch(
  '/preferences',
  validate(updatePreferencesSchema),
  usersController.updatePreferences
);

export const usersRoutes = router;
