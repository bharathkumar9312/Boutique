import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { authRateLimiter } from '@/middleware/rateLimiter';
import { validate } from '@/middleware/validate';
import * as authController from './auth.controller';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from './auth.validator';

const router = Router();

router.post('/register', authRateLimiter, validate({ body: registerSchema }), asyncHandler(authController.register));
router.post('/login', authRateLimiter, validate({ body: loginSchema }), asyncHandler(authController.login));
router.post('/admin/login', authRateLimiter, validate({ body: loginSchema }), asyncHandler(authController.adminLogin));
router.post('/refresh', asyncHandler(authController.refresh));
router.post('/logout', asyncHandler(authController.logout));
router.post('/forgot-password', authRateLimiter, validate({ body: forgotPasswordSchema }), asyncHandler(authController.forgotPassword));
router.post('/reset-password', authRateLimiter, validate({ body: resetPasswordSchema }), asyncHandler(authController.resetPassword));
router.get('/me', authenticate, asyncHandler(authController.me));

export default router;
