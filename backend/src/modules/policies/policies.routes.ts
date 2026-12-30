import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as policiesController from './policies.controller';
import { upsertPolicySchema } from './policies.validator';

const router = Router();

router.get('/', asyncHandler(policiesController.list));
router.get('/:slug', asyncHandler(policiesController.getBySlug));
router.put('/:slug', authenticate, requireSuperAdmin, validate({ body: upsertPolicySchema }), asyncHandler(policiesController.upsert));

export default router;
