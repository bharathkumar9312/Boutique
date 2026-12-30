import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as categoriesController from './categories.controller';
import { createCategorySchema, updateCategorySchema } from './categories.validator';

const router = Router();

router.get('/', asyncHandler(categoriesController.listPublic));
router.get('/admin/all', authenticate, requireAdmin, asyncHandler(categoriesController.listAdmin));
router.get('/:slug', asyncHandler(categoriesController.getBySlug));

router.post('/', authenticate, requireAdmin, validate({ body: createCategorySchema }), asyncHandler(categoriesController.create));
router.patch('/:id', authenticate, requireAdmin, validate({ body: updateCategorySchema }), asyncHandler(categoriesController.update));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(categoriesController.remove));

export default router;
