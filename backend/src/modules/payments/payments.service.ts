import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { env } from '@/config/env';
import { AppError } from '@/utils/AppError';
import { generateOrderNumber, generateTrackingCode } from '@/utils/codes';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';
import { calculateDeliveryCharge, getDeliverySettings } from '@/modules/delivery/delivery.service';

export function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string,
  secret = env.RAZORPAY_KEY_SECRET
): boolean {
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string | Buffer,
  signature: string,
  secret = env.RAZORPAY_WEBHOOK_SECRET
): boolean {
  if (!secret) return false;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const actualBuf = Buffer.from(signature, 'utf8');
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

function getEffectiveUnitPrice(price: unknown, offerPrice: unknown): number {
  const reg = Number(price);
  const offer = offerPrice != null ? Number(offerPrice) : null;
  return offer != null && offer < reg ? offer : reg;
}

export async function initCheckoutPayment(userId: string, requestedProvider?: 'DEMO' | 'RAZORPAY') {
  const provider = requestedProvider ?? env.PAYMENT_MODE;

  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: true,
          variant: true,
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError('Your shopping bag is empty', 400);
  }

  let subtotal = 0;
  for (const item of cart.items) {
    if (!item.product.isActive || item.product.isArchived || !item.variant.isActive) {
      throw new AppError(`${item.product.name} is no longer available`, 400);
    }
    if (item.variant.stock < item.quantity) {
      throw new AppError(
        `Insufficient stock for ${item.product.name} (${item.variant.size} / ${item.variant.color})`,
        400
      );
    }
    subtotal += getEffectiveUnitPrice(item.product.price, item.product.offerPrice) * item.quantity;
  }

  const deliverySettings = await getDeliverySettings();
  const deliveryCharge = calculateDeliveryCharge(subtotal, deliverySettings);
  const totalAmount = Number((subtotal + deliveryCharge).toFixed(2));

  if (provider === 'RAZORPAY') {
    if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
      throw new AppError(
        'Razorpay credentials are not configured. Switch PAYMENT_MODE=DEMO or configure Razorpay keys.',
        503
      );
    }

    const rzp = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });

    const rzpOrder = await rzp.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    const payment = await prisma.payment.create({
      data: {
        provider: 'RAZORPAY',
        status: 'PENDING',
        amount: totalAmount,
        currency: 'INR',
        razorpayOrderId: rzpOrder.id,
      },
    });

    return {
      provider: 'RAZORPAY' as const,
      paymentId: payment.id,
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: env.RAZORPAY_KEY_ID,
      amount: totalAmount,
      currency: 'INR',
    };
  }

  const payment = await prisma.payment.create({
    data: {
      provider: 'DEMO',
      status: 'PENDING',
      amount: totalAmount,
      currency: 'INR',
    },
  });

  return {
    provider: 'DEMO' as const,
    paymentId: payment.id,
    amount: totalAmount,
    currency: 'INR',
  };
}

async function resolveShippingAddress(
  userId: string,
  addressId?: string,
  shippingAddress?: Record<string, unknown>
) {
  if (addressId) {
    const saved = await prisma.address.findFirst({ where: { id: addressId, userId } });
    if (!saved) throw new AppError('Selected delivery address not found', 404);
    return {
      recipientName: saved.recipientName,
      phone: saved.phone,
      houseNumber: saved.houseNumber,
      street: saved.street,
      area: saved.area,
      city: saved.city,
      district: saved.district,
      state: saved.state,
      pinCode: saved.pinCode,
      deliveryInstructions: saved.deliveryInstructions,
    };
  }
  if (!shippingAddress) {
    throw new AppError('Delivery address is required', 400);
  }
  return shippingAddress;
}

async function finalizePaidOrderInTransaction(params: {
  tx: Prisma.TransactionClient;
  userId: string;
  paymentId: string;
  paymentStatus: 'DEMO_SUCCESS' | 'PAID';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressSnapshot: Record<string, unknown>;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
}) {
  const { tx, userId } = params;

  const cart = await tx.cart.findUnique({
    where: { userId },
    include: {
      items: {
        include: {
          product: {
            include: { images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 } },
          },
          variant: true,
        },
      },
    },
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError('Cart is empty, cannot create order', 400);
  }

  let subtotal = 0;
  const orderItemsData: Array<{
    productId: string;
    variantId: string;
    productName: string;
    productSku: string;
    variantSku: string | null;
    size: string;
    color: string;
    imageUrl: string | null;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }> = [];

  for (const item of cart.items) {
    // Atomic conditional stock deduction to prevent overselling under concurrency
    const updated = await tx.productVariant.updateMany({
      where: {
        id: item.variantId,
        isActive: true,
        stock: { gte: item.quantity },
      },
      data: {
        stock: { decrement: item.quantity },
      },
    });

    if (updated.count === 0) {
      throw new AppError(
        `Insufficient stock for ${item.product.name} (${item.variant.size} / ${item.variant.color})`,
        409
      );
    }

    const newStock = item.variant.stock - item.quantity;
    await tx.inventoryMovement.create({
      data: {
        variantId: item.variantId,
        type: 'ORDER_DEDUCTION',
        quantityDelta: -item.quantity,
        previousStock: item.variant.stock,
        newStock,
        reason: `Order checkout (${params.paymentStatus})`,
        performedById: userId,
      },
    });

    await tx.product.update({
      where: { id: item.productId },
      data: { soldCount: { increment: item.quantity } },
    });

    const unitPrice = getEffectiveUnitPrice(item.product.price, item.product.offerPrice);
    const lineTotal = Number((unitPrice * item.quantity).toFixed(2));
    subtotal += lineTotal;

    orderItemsData.push({
      productId: item.productId,
      variantId: item.variantId,
      productName: item.product.name,
      productSku: item.product.sku,
      variantSku: item.variant.variantSku,
      size: item.variant.size,
      color: item.variant.color,
      imageUrl: item.product.images[0]?.url ?? null,
      unitPrice,
      quantity: item.quantity,
      lineTotal,
    });
  }

  let deliverySettings = await tx.deliverySetting.findFirst();
  if (!deliverySettings) {
    deliverySettings = await tx.deliverySetting.create({ data: {} });
  }
  const deliveryCharge = calculateDeliveryCharge(subtotal, deliverySettings);
  const totalAmount = Number((subtotal + deliveryCharge).toFixed(2));

  const orderNumber = generateOrderNumber();
  const trackingCode = generateTrackingCode();

  const order = await tx.order.create({
    data: {
      orderNumber,
      trackingCode,
      userId,
      customerName: params.customerName,
      customerEmail: params.customerEmail,
      customerPhone: params.customerPhone,
      shippingAddress: params.addressSnapshot as any,
      subtotal,
      deliveryCharge,
      discount: 0,
      totalAmount,
      orderStatus: 'PENDING',
      paymentStatus: params.paymentStatus,
      items: { create: orderItemsData },
      statusHistory: {
        create: [
          {
            previousStatus: null,
            newStatus: 'PENDING',
            updatedById: userId,
            notes: `Order placed with payment (${params.paymentStatus}), awaiting owner confirmation`,
          },
        ],
      },
    },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });

  await tx.payment.update({
    where: { id: params.paymentId },
    data: {
      orderId: order.id,
      status: params.paymentStatus,
      amount: totalAmount,
      ...(params.razorpayPaymentId ? { razorpayPaymentId: params.razorpayPaymentId } : {}),
      ...(params.razorpaySignature ? { razorpaySignature: params.razorpaySignature } : {}),
    },
  });

  await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

  return order;
}

export async function completeDemoPayment(
  userId: string,
  input: {
    paymentId: string;
    outcome: 'SUCCESS' | 'FAILED';
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    addressId?: string;
    shippingAddress?: Record<string, unknown>;
  }
) {
  const payment = await prisma.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment || payment.provider !== 'DEMO') {
    throw new AppError('Demo payment record not found', 404);
  }
  if (payment.status !== 'PENDING') {
    throw new AppError('This payment has already been processed', 400);
  }

  if (input.outcome === 'FAILED') {
    const failed = await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'DEMO_FAILED',
        failureReason: 'Simulated failure in DEMO PAYMENT MODE',
      },
    });
    return { status: failed.status, order: null };
  }

  const addressSnapshot = await resolveShippingAddress(userId, input.addressId, input.shippingAddress);

  const order = await prisma.$transaction((tx) =>
    finalizePaidOrderInTransaction({
      tx,
      userId,
      paymentId: payment.id,
      paymentStatus: 'DEMO_SUCCESS',
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      addressSnapshot,
    })
  );

  return { status: 'DEMO_SUCCESS' as const, order };
}

export async function verifyAndCompleteRazorpayPayment(
  userId: string,
  input: {
    paymentId: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    addressId?: string;
    shippingAddress?: Record<string, unknown>;
  }
) {
  const payment = await prisma.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment || payment.provider !== 'RAZORPAY') {
    throw new AppError('Razorpay payment record not found', 404);
  }

  if (payment.razorpayOrderId && payment.razorpayOrderId !== input.razorpayOrderId) {
    throw new AppError('Razorpay order ID mismatch', 400);
  }

  if (payment.status === 'PAID' && payment.orderId) {
    const existingOrder = await prisma.order.findUnique({
      where: { id: payment.orderId },
      include: { items: true, statusHistory: true },
    });
    return { status: 'PAID' as const, order: existingOrder };
  }

  const isValid = verifyRazorpaySignature(
    input.razorpayOrderId,
    input.razorpayPaymentId,
    input.razorpaySignature
  );

  if (!isValid) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'FAILED', failureReason: 'Invalid Razorpay signature' },
    });
    throw new AppError('Payment signature verification failed', 400);
  }

  const addressSnapshot = await resolveShippingAddress(userId, input.addressId, input.shippingAddress);

  const order = await prisma.$transaction((tx) =>
    finalizePaidOrderInTransaction({
      tx,
      userId,
      paymentId: payment.id,
      paymentStatus: 'PAID',
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerPhone: input.customerPhone,
      addressSnapshot,
      razorpayPaymentId: input.razorpayPaymentId,
      razorpaySignature: input.razorpaySignature,
    })
  );

  return { status: 'PAID' as const, order };
}

export async function handleRazorpayWebhook(rawBody: Buffer, signature: string, event: any) {
  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    throw new AppError('Invalid webhook signature', 401);
  }

  const eventType = event?.event as string | undefined;
  const paymentEntity = event?.payload?.payment?.entity;
  const rzpOrderId = paymentEntity?.order_id as string | undefined;
  const rzpPaymentId = paymentEntity?.id as string | undefined;

  if (!rzpOrderId) {
    return { ignored: true };
  }

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: rzpOrderId },
  });

  if (!payment) {
    return { ignored: true };
  }

  // Idempotency: ignore if already reconciled
  if (payment.status === 'PAID' || (rzpPaymentId && payment.razorpayPaymentId === rzpPaymentId)) {
    return { idempotent: true, status: payment.status };
  }

  if (eventType === 'payment.failed') {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        razorpayPaymentId: rzpPaymentId ?? null,
        failureReason: paymentEntity?.error_description ?? 'Payment failed at gateway',
        rawPayload: event,
      },
    });
    return { processed: true, status: 'FAILED' };
  }

  if (eventType === 'payment.captured') {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'PAID',
        razorpayPaymentId: rzpPaymentId ?? null,
        rawPayload: event,
      },
    });
    return { processed: true, status: 'PAID' };
  }

  return { ignored: true };
}

export async function listAdminPayments(query: Record<string, unknown>) {
  const { page, limit, skip } = parsePagination(query.page, query.limit || 20);
  const where: Prisma.PaymentWhereInput = {};
  if (query.status) where.status = query.status as any;
  if (query.provider) where.provider = query.provider as any;
  if (query.search) {
    const q = String(query.search).trim();
    where.OR = [
      { razorpayOrderId: { contains: q, mode: 'insensitive' } },
      { razorpayPaymentId: { contains: q, mode: 'insensitive' } },
      { order: { orderNumber: { contains: q, mode: 'insensitive' } } },
      { order: { trackingCode: { contains: q, mode: 'insensitive' } } },
      { order: { customerName: { contains: q, mode: 'insensitive' } } },
      { order: { customerEmail: { contains: q, mode: 'insensitive' } } },
    ];
  }

  const [items, total] = await Promise.all([
    prisma.payment.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            trackingCode: true,
            customerName: true,
            customerEmail: true,
          },
        },
      },
    }),
    prisma.payment.count({ where }),
  ]);

  return { items, meta: buildPaginationMeta(page, limit, total) };
}
