import { Router } from 'express';
import multer from 'multer';
import { env } from '../../config/env';
import { requireAuth } from '../../middleware/auth.middleware';
import { validate } from '../../middleware/validate.middleware';
import { documentsController } from './documents.controller';
import { updateDocumentSchema } from './documents.validator';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_FILE_SIZE,
    files: 10,
  },
});

const router = Router();

router.use(requireAuth);

router.post('/upload', upload.array('files', 10), documentsController.upload);
router.get('/live', documentsController.liveQuery);
router.get('/', documentsController.list);
router.get('/:id', documentsController.getById);
router.patch(
  '/:id',
  validate(updateDocumentSchema),
  documentsController.rename
);
router.delete('/:id', documentsController.remove);
router.post('/:id/reprocess', documentsController.reprocess);
router.get('/:id/status', documentsController.getStatus);
router.get('/:id/preview', documentsController.getPreview);
router.get('/:id/download', documentsController.download);

export const documentsRoutes = router;
