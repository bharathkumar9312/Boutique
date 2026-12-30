import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as inventoryController from './inventory.controller';
import { adjustInventorySchema } from './inventory.validator';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/', asyncHandler(inventoryController.overview));
router.get('/movements', asyncHandler(inventoryController.movements));
router.post('/adjust', validate({ body: adjustInventorySchema }), asyncHandler(inventoryController.adjust));

export default router;
