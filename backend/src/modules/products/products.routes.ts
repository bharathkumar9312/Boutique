import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as productsController from './products.controller';
import { createProductSchema, updateProductSchema } from './products.validator';

const router = Router();

router.get('/', asyncHandler(productsController.listPublic));
router.get('/trending', asyncHandler(productsController.trending));
router.get('/admin/all', authenticate, requireAdmin, asyncHandler(productsController.listAdmin));
router.get('/admin/upload-signature', authenticate, requireAdmin, asyncHandler(productsController.uploadSignature));
router.get('/admin/:id', authenticate, requireAdmin, asyncHandler(productsController.getAdminById));
router.get('/:slug', asyncHandler(productsController.getBySlug));

router.post('/', authenticate, requireAdmin, validate({ body: createProductSchema }), asyncHandler(productsController.create));
router.patch('/:id', authenticate, requireAdmin, validate({ body: updateProductSchema }), asyncHandler(productsController.update));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(productsController.archive));

export default router;
