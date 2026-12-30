import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as blogsController from './blogs.controller';
import { blogBodySchema } from './blogs.validator';

const router = Router();

router.get('/', asyncHandler(blogsController.listPublic));
router.get('/admin/all', authenticate, requireSuperAdmin, asyncHandler(blogsController.listAdmin));
router.get('/:slug', asyncHandler(blogsController.getBySlug));
router.post('/', authenticate, requireSuperAdmin, validate({ body: blogBodySchema }), asyncHandler(blogsController.create));
router.put('/:id', authenticate, requireSuperAdmin, validate({ body: blogBodySchema }), asyncHandler(blogsController.update));
router.delete('/:id', authenticate, requireSuperAdmin, asyncHandler(blogsController.remove));

export default router;
