import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin, requireSuperAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as settingsController from './settings.controller';
import { updateBannersSchema, updateEmailSettingsSchema, updateWebsiteSettingsSchema } from './settings.validator';

const router = Router();

router.get('/', asyncHandler(settingsController.get));
router.patch('/', authenticate, requireSuperAdmin, validate({ body: updateWebsiteSettingsSchema }), asyncHandler(settingsController.update));
router.patch('/banners', authenticate, requireAdmin, validate({ body: updateBannersSchema }), asyncHandler(settingsController.updateBanners));
router.patch('/email', authenticate, requireAdmin, validate({ body: updateEmailSettingsSchema }), asyncHandler(settingsController.updateEmail));
router.post('/email/test', authenticate, requireAdmin, asyncHandler(settingsController.testEmail));

export default router;
