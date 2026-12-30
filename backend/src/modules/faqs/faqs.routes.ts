import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as faqsController from './faqs.controller';
import { faqBodySchema } from './faqs.validator';

const router = Router();

router.get('/', asyncHandler(faqsController.listPublic));
router.get('/admin/all', authenticate, requireSuperAdmin, asyncHandler(faqsController.listAdmin));
router.post('/', authenticate, requireSuperAdmin, validate({ body: faqBodySchema }), asyncHandler(faqsController.create));
router.put('/:id', authenticate, requireSuperAdmin, validate({ body: faqBodySchema }), asyncHandler(faqsController.update));
router.delete('/:id', authenticate, requireSuperAdmin, asyncHandler(faqsController.remove));

export default router;
