import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as paymentsService from './payments.service';

export async function initCheckout(req: AuthenticatedRequest, res: Response) {
  const data = await paymentsService.initCheckoutPayment(
    req.user!.id,
    req.body?.provider,
    req.body?.directItem
  );
  res.json({ success: true, data });
}

export async function demoComplete(req: AuthenticatedRequest, res: Response) {
  const data = await paymentsService.completeDemoPayment(req.user!.id, req.body);
  res.json({
    success: true,
    data,
    message:
      data.status === 'DEMO_SUCCESS'
        ? 'Demo payment succeeded and order confirmed'
        : 'Demo payment failed as simulated',
  });
}

export async function razorpayVerify(req: AuthenticatedRequest, res: Response) {
  const data = await paymentsService.verifyAndCompleteRazorpayPayment(req.user!.id, req.body);
  res.json({ success: true, data, message: 'Payment verified and order confirmed' });
}

export async function razorpayWebhook(req: Request, res: Response) {
  const signature = String(req.headers['x-razorpay-signature'] || '');
  const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body));
  const parsed = Buffer.isBuffer(req.body) ? JSON.parse(req.body.toString('utf8')) : req.body;
  const data = await paymentsService.handleRazorpayWebhook(rawBody, signature, parsed);
  res.json({ success: true, data });
}

export async function listAdmin(req: Request, res: Response) {
  const result = await paymentsService.listAdminPayments(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}
