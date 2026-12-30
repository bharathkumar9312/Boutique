import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as usersController from './users.controller';
import { createAdminUserSchema, updateAdminUserStatusSchema } from './users.validator';

const router = Router();

router.use(authenticate, requireSuperAdmin);
router.get('/', asyncHandler(usersController.list));
router.post('/', validate({ body: createAdminUserSchema }), asyncHandler(usersController.create));
router.patch('/:id/status', validate({ body: updateAdminUserStatusSchema }), asyncHandler(usersController.updateStatus));

export default router;
