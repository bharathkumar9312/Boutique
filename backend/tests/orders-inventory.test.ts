import { prisma } from '@/config/prisma';
import { addItemToCart } from '@/modules/cart/cart.service';
import { calculateDeliveryCharge } from '@/modules/delivery/delivery.service';
import { updateOrderStatus } from '@/modules/orders/orders.service';
import { trackCustomerOrder } from '@/modules/tracking/tracking.service';

jest.mock('@/config/prisma', () => ({
  prisma: {
    productVariant: { findFirst: jest.fn(), findUnique: jest.fn(), update: jest.fn() },
    cart: { upsert: jest.fn(), findUnique: jest.fn() },
    cartItem: { findUnique: jest.fn(), create: jest.fn(), update: jest.fn() },
    order: { findUnique: jest.fn(), update: jest.fn() },
    orderStatusHistory: { create: jest.fn() },
    inventoryMovement: { create: jest.fn() },
    product: { updateMany: jest.fn() },
    $transaction: jest.fn((fn: any) => fn(prisma)),
  },
}));

describe('Cart, Delivery, Orders & Tracking Logic', () => {
  it('prevents adding quantity beyond available variant stock', async () => {
    (prisma.productVariant.findFirst as jest.Mock).mockResolvedValueOnce({
      id: 'var-1',
      productId: 'prod-1',
      stock: 2,
      isActive: true,
    });
    (prisma.cart.upsert as jest.Mock).mockResolvedValueOnce({ id: 'cart-1' });
    (prisma.cartItem.findUnique as jest.Mock).mockResolvedValueOnce({ id: 'ci-1', quantity: 1 });

    await expect(
      addItemToCart('user-1', { productId: 'prod-1', variantId: 'var-1', quantity: 3 })
    ).rejects.toThrow('Only 2 unit(s) available in stock');
  });

  it('calculates flat delivery charge vs free delivery threshold', () => {
    const settings = {
      flatDeliveryCharge: 99,
      freeDeliveryThreshold: 1999,
      isFreeDeliveryEnabled: true,
    };
    expect(calculateDeliveryCharge(1500, settings)).toBe(99);
    expect(calculateDeliveryCharge(1999, settings)).toBe(0);
    expect(calculateDeliveryCharge(2500, settings)).toBe(0);
  });

  it('enforces valid order status transitions', async () => {
    (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'ord-1',
      orderNumber: 'ORD-2026-100001',
      orderStatus: 'DELIVERED',
      paymentStatus: 'DEMO_SUCCESS',
      items: [],
    });

    await expect(
      updateOrderStatus('ord-1', 'PREPARING', 'admin-1')
    ).rejects.toThrow('Invalid status transition from DELIVERED to PREPARING');
  });

  it('enforces customer ownership on order tracking', async () => {
    (prisma.order.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'ord-1',
      userId: 'owner-user-1',
      orderNumber: 'ORD-2026-100001',
      trackingCode: 'BQ-2026-100001',
      items: [],
      statusHistory: [],
    });

    await expect(
      trackCustomerOrder('other-user-2', 'BQ-2026-100001')
    ).rejects.toThrow('You do not have permission to view this order');
  });
});
