import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import * as dashboardController from './dashboard.controller';

const router = Router();

router.use(authenticate, requireAdmin);
router.get('/overview', asyncHandler(dashboardController.overview));

export default router;
