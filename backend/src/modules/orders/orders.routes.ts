import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as ordersController from './orders.controller';
import { updateOrderStatusSchema } from './orders.validator';

const router = Router();

router.get('/my', authenticate, asyncHandler(ordersController.listMyOrders));
router.get('/my/:orderNumber', authenticate, asyncHandler(ordersController.getMyOrder));

router.get('/admin/all', authenticate, requireAdmin, asyncHandler(ordersController.listAdmin));
router.get('/admin/:id', authenticate, requireAdmin, asyncHandler(ordersController.getAdmin));
router.patch(
  '/admin/:id/status',
  authenticate,
  requireAdmin,
  validate({ body: updateOrderStatusSchema }),
  asyncHandler(ordersController.updateStatus)
);

export default router;
