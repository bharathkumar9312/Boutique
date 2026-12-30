import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import * as trackingController from './tracking.controller';

const router = Router();

router.get('/:trackingCode', authenticate, asyncHandler(trackingController.trackByCode));

export default router;
