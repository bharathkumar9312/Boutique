import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import * as customersController from './customers.controller';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/', asyncHandler(customersController.list));
router.get('/:id', asyncHandler(customersController.getById));

export default router;
