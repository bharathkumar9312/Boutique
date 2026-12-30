import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as deliveryController from './delivery.controller';
import { updateDeliverySettingsSchema } from './delivery.validator';

const router = Router();

router.get('/', asyncHandler(deliveryController.get));
router.patch('/', authenticate, requireAdmin, validate({ body: updateDeliverySettingsSchema }), asyncHandler(deliveryController.update));

export default router;
