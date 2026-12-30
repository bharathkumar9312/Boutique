import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { requireAdmin } from '@/middleware/rbac';
import { validate } from '@/middleware/validate';
import * as paymentsController from './payments.controller';
import {
  demoCompletePaymentSchema,
  initCheckoutPaymentSchema,
  razorpayVerifySchema,
} from './payments.validator';

const router = Router();

router.post('/checkout/init', authenticate, validate({ body: initCheckoutPaymentSchema }), asyncHandler(paymentsController.initCheckout));
router.post('/demo/complete', authenticate, validate({ body: demoCompletePaymentSchema }), asyncHandler(paymentsController.demoComplete));
router.post('/razorpay/verify', authenticate, validate({ body: razorpayVerifySchema }), asyncHandler(paymentsController.razorpayVerify));
router.post('/razorpay/webhook', asyncHandler(paymentsController.razorpayWebhook));
router.get('/admin/all', authenticate, requireAdmin, asyncHandler(paymentsController.listAdmin));

export default router;
