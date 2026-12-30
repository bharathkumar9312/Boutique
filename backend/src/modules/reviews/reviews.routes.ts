import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as reviewsController from './reviews.controller';
import { reviewBodySchema } from './reviews.validator';

const router = Router();

router.get('/', asyncHandler(reviewsController.listPublic));
router.get('/admin/all', authenticate, requireSuperAdmin, asyncHandler(reviewsController.listAdmin));
router.post('/', authenticate, requireSuperAdmin, validate({ body: reviewBodySchema }), asyncHandler(reviewsController.create));
router.put('/:id', authenticate, requireSuperAdmin, validate({ body: reviewBodySchema }), asyncHandler(reviewsController.update));
router.delete('/:id', authenticate, requireSuperAdmin, asyncHandler(reviewsController.remove));

export default router;
