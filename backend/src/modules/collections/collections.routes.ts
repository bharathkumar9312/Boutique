import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as collectionsController from './collections.controller';
import {
  collectionProductsSchema,
  createCollectionSchema,
  updateCollectionSchema,
} from './collections.validator';

const router = Router();

router.get('/', asyncHandler(collectionsController.listPublic));
router.get('/admin/all', authenticate, requireAdmin, asyncHandler(collectionsController.listAdmin));
router.get('/:slug', asyncHandler(collectionsController.getBySlug));

router.post('/', authenticate, requireAdmin, validate({ body: createCollectionSchema }), asyncHandler(collectionsController.create));
router.patch('/:id', authenticate, requireAdmin, validate({ body: updateCollectionSchema }), asyncHandler(collectionsController.update));
router.post('/:id/products', authenticate, requireAdmin, validate({ body: collectionProductsSchema }), asyncHandler(collectionsController.addProducts));
router.delete('/:id/products/:productId', authenticate, requireAdmin, asyncHandler(collectionsController.removeProduct));

export default router;
