import crypto from 'crypto';
import { env } from '@/config/env';
import { prisma } from '@/config/prisma';
import {
  completeDemoPayment,
  handleRazorpayWebhook,
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '@/modules/payments/payments.service';

jest.mock('@/config/prisma', () => ({
  prisma: {
    payment: { findUnique: jest.fn(), update: jest.fn() },
    $transaction: jest.fn(),
  },
}));

describe('Payments (Demo & Razorpay Readiness)', () => {
  it('simulates DEMO_FAILED without creating an order or deducting stock', async () => {
    (prisma.payment.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'pay-1',
      provider: 'DEMO',
      status: 'PENDING',
    });
    (prisma.payment.update as jest.Mock).mockResolvedValueOnce({
      id: 'pay-1',
      status: 'DEMO_FAILED',
    });

    const result = await completeDemoPayment('user-1', {
      paymentId: 'pay-1',
      outcome: 'FAILED',
      customerName: 'Meera',
      customerEmail: 'meera@example.com',
      customerPhone: '9876543210',
    });

    expect(result.status).toBe('DEMO_FAILED');
    expect(result.order).toBeNull();
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('verifies Razorpay payment signature using HMAC-SHA256', () => {
    const secret = 'test_rzp_secret_123';
    const orderId = 'order_ABC123';
    const paymentId = 'pay_XYZ789';
    const validSig = crypto
      .createHmac('sha256', secret)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    expect(verifyRazorpaySignature(orderId, paymentId, validSig, secret)).toBe(true);
    expect(verifyRazorpaySignature(orderId, paymentId, 'tampered_sig', secret)).toBe(false);
  });

  it('handles Razorpay webhook idempotency cleanly', async () => {
    const webhookSecret = 'whsec_test_123';
    const payload = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: { id: 'pay_123', order_id: 'order_123' },
        },
      },
    });
    const rawBody = Buffer.from(payload, 'utf8');
    const sig = crypto.createHmac('sha256', webhookSecret).update(rawBody).digest('hex');

    expect(verifyRazorpayWebhookSignature(rawBody, sig, webhookSecret)).toBe(true);

    (prisma.payment.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'pay-db-1',
      status: 'PAID',
      razorpayOrderId: 'order_123',
      razorpayPaymentId: 'pay_123',
    });

    // Should return idempotent without updating again
    (env as any).RAZORPAY_WEBHOOK_SECRET = webhookSecret;
    const res = await handleRazorpayWebhook(rawBody, sig, JSON.parse(payload));
    expect(res).toEqual({ idempotent: true, status: 'PAID' });
    expect(prisma.payment.update).not.toHaveBeenCalled();
  });
});
