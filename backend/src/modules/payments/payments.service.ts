import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Prisma } from '@prisma/client';
import { prisma } from '@/config/prisma';
import { env } from '@/config/env';
import { AppError } from '@/utils/AppError';
import { generateOrderNumber, generateTrackingCode } from '@/utils/codes';
import { buildPaginationMeta, parsePagination } from '@/utils/pagination';
import { calculateDeliveryCharge, getDeliverySettings } from '@/modules/delivery/delivery.service';
import { getWebsiteSettingsRaw } from '@/modules/settings/settings.service';
import { sendOrderConfirmationEmail } from '@/utils/mailer';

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

export interface DirectBuyItemInput {
  productId: string;
  variantId: string;
  quantity: number;
}

export async function initCheckoutPayment(
  userId: string,
  requestedProvider?: 'DEMO' | 'RAZORPAY',
  directItem?: DirectBuyItemInput
) {
  if (requestedProvider === 'DEMO' && env.PAYMENT_MODE !== 'DEMO') {
    throw new AppError('Demo payment mode is disabled', 403);
  }
  const provider = requestedProvider ?? env.PAYMENT_MODE;

  let subtotal = 0;

  if (directItem) {
    const variant = await prisma.productVariant.findFirst({
      where: {
        id: directItem.variantId,
        productId: directItem.productId,
        isActive: true,
        product: { isActive: true, isArchived: false },
      },
      include: { product: true },
    });
    if (!variant) {
      throw new AppError('Selected product variant is no longer available', 400);
    }
    if (variant.stock < directItem.quantity) {
      throw new AppError(
        `Insufficient stock for ${variant.product.name} (${variant.size} / ${variant.color})`,
        400
      );
    }
    subtotal =
      getEffectiveUnitPrice(variant.product.price, variant.product.offerPrice) *
      directItem.quantity;
  } else {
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
        rawPayload: { initiatedByUserId: userId },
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
      rawPayload: { initiatedByUserId: userId },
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
  expectedAmount: number;
  paymentStatus: 'DEMO_SUCCESS' | 'PAID';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressSnapshot: Record<string, unknown>;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  directItem?: DirectBuyItemInput;
}) {
  const { tx, userId, directItem } = params;

  let cartIdToClear: string | null = null;
  let itemsToOrder: Array<{
    productId: string;
    variantId: string;
    quantity: number;
    product: {
      name: string;
      sku: string;
      price: unknown;
      offerPrice: unknown;
      images: Array<{ url: string }>;
    };
    variant: {
      variantSku: string | null;
      size: string;
      color: string;
      stock: number;
    };
  }> = [];

  if (directItem) {
    const variant = await tx.productVariant.findFirst({
      where: {
        id: directItem.variantId,
        productId: directItem.productId,
        isActive: true,
        product: { isActive: true, isArchived: false },
      },
      include: {
        product: {
          include: { images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 } },
        },
      },
    });
    if (!variant) {
      throw new AppError('Selected product variant is no longer available', 400);
    }
    itemsToOrder = [
      {
        productId: directItem.productId,
        variantId: directItem.variantId,
        quantity: directItem.quantity,
        product: variant.product,
        variant,
      },
    ];
  } else {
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
    cartIdToClear = cart.id;
    itemsToOrder = cart.items;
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

  for (const item of itemsToOrder) {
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

  if (Math.abs(totalAmount - params.expectedAmount) > 0.01) {
    throw new AppError(
      'Order total changed after payment was initialized. Please restart checkout.',
      400
    );
  }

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

  if (cartIdToClear) {
    await tx.cartItem.deleteMany({ where: { cartId: cartIdToClear } });
  }

  return order;
}

async function dispatchOrderConfirmationEmail(
  order: {
    orderNumber: string;
    trackingCode: string;
    customerName: string;
    customerEmail: string;
    subtotal: unknown;
    deliveryCharge: unknown;
    totalAmount: unknown;
    items: Array<{
      productName: string;
      size: string;
      color: string;
      quantity: number;
      unitPrice: unknown;
      lineTotal: unknown;
    }>;
  },
  userId?: string
) {
  try {
    const settings = await getWebsiteSettingsRaw();
    const smtpUser = settings.smtpUser || env.SMTP_USER;
    const smtpAppPassword = settings.smtpAppPassword || env.SMTP_APP_PASSWORD;
    if (!smtpUser || !smtpAppPassword) return;

    const recipients = new Set<string>();
    if (order.customerEmail) recipients.add(order.customerEmail.trim());
    if (userId) {
      const accountUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { email: true },
      });
      if (accountUser?.email) recipients.add(accountUser.email.trim());
    }

    for (const toEmail of recipients) {
      await sendOrderConfirmationEmail({
        smtpUser,
        smtpAppPassword,
        toEmail,
        customerName: order.customerName,
        brandName: settings.brandName,
        logoUrl: settings.logoUrl,
        appUrl: env.APP_URL,
        orderNumber: order.orderNumber,
        trackingCode: order.trackingCode,
        subtotal: Number(order.subtotal),
        deliveryCharge: Number(order.deliveryCharge),
        totalAmount: Number(order.totalAmount),
        items: order.items.map((item) => ({
          productName: item.productName,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          lineTotal: Number(item.lineTotal),
        })),
      });
    }
  } catch (err) {
    console.error('Failed to send order confirmation email:', err);
  }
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
    directItem?: DirectBuyItemInput;
  }
) {
  const payment = await prisma.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment || payment.provider !== 'DEMO') {
    throw new AppError('Demo payment record not found', 404);
  }
  const ownerUserId = (payment.rawPayload as { initiatedByUserId?: string } | null)?.initiatedByUserId;
  if (ownerUserId && ownerUserId !== userId) {
    throw new AppError('You do not have permission to complete this payment', 403);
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

  const order = await prisma.$transaction(
    (tx) =>
      finalizePaidOrderInTransaction({
        tx,
        userId,
        paymentId: payment.id,
        expectedAmount: Number(payment.amount),
        paymentStatus: 'DEMO_SUCCESS',
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        addressSnapshot,
        directItem: input.directItem,
      }),
    { maxWait: 10000, timeout: 20000 }
  );

  await dispatchOrderConfirmationEmail(order, userId);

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
    directItem?: DirectBuyItemInput;
  }
) {
  const payment = await prisma.payment.findUnique({ where: { id: input.paymentId } });
  if (!payment || payment.provider !== 'RAZORPAY') {
    throw new AppError('Razorpay payment record not found', 404);
  }
  const ownerUserId = (payment.rawPayload as { initiatedByUserId?: string } | null)?.initiatedByUserId;
  if (ownerUserId && ownerUserId !== userId) {
    throw new AppError('You do not have permission to verify this payment', 403);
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

  const order = await prisma.$transaction(
    (tx) =>
      finalizePaidOrderInTransaction({
        tx,
        userId,
        paymentId: payment.id,
        expectedAmount: Number(payment.amount),
        paymentStatus: 'PAID',
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        addressSnapshot,
        razorpayPaymentId: input.razorpayPaymentId,
        razorpaySignature: input.razorpaySignature,
        directItem: input.directItem,
      }),
    { maxWait: 10000, timeout: 20000 }
  );

  await dispatchOrderConfirmationEmail(order, userId);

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
