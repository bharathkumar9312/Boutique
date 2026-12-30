export const USER_ROLES = {
  CUSTOMER: 'CUSTOMER',
  ADMIN: 'ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
  STAFF: 'STAFF',
} as const;

export type UserRole = (typeof USER_ROLES)[keyof typeof USER_ROLES];

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'READY_TO_SHIP',
  'SHIPPED',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED',
  'RETURN_REQUESTED',
  'RETURNED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const VALID_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ['CONFIRMED', 'PREPARING', 'CANCELLED'],
  CONFIRMED: ['PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
  PREPARING: ['READY_TO_SHIP', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
  READY_TO_SHIP: ['SHIPPED', 'DELIVERED', 'CANCELLED'],
  SHIPPED: ['OUT_FOR_DELIVERY', 'DELIVERED'],
  OUT_FOR_DELIVERY: ['DELIVERED'],
  DELIVERED: ['RETURN_REQUESTED'],
  CANCELLED: [],
  RETURN_REQUESTED: ['RETURNED', 'DELIVERED'],
  RETURNED: [],
};

export const PAYMENT_STATUSES = [
  'PENDING',
  'DEMO_SUCCESS',
  'DEMO_FAILED',
  'PAID',
  'FAILED',
  'REFUNDED',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const PAID_PAYMENT_STATUSES: readonly PaymentStatus[] = ['DEMO_SUCCESS', 'PAID'];

export const PAYMENT_PROVIDERS = ['DEMO', 'RAZORPAY'] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const INVENTORY_MOVEMENT_TYPES = [
  'INITIAL_STOCK',
  'ORDER_DEDUCTION',
  'ORDER_CANCEL_RELEASE',
  'ADMIN_ADJUSTMENT',
  'RETURN_RESTOCK',
] as const;

export type InventoryMovementType = (typeof INVENTORY_MOVEMENT_TYPES)[number];

export const TRENDING_MIN_SOLD_UNITS = 10;
export const MAX_PRODUCT_IMAGES = 3;
export const MIN_PRODUCT_IMAGES = 1;
export const DEFAULT_LOW_STOCK_THRESHOLD = 5;
export const DEFAULT_PAGE_SIZE = 12;
export const MAX_PAGE_SIZE = 50;
