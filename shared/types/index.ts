import type { OrderStatus, PaymentProvider, PaymentStatus, UserRole } from '../constants';

export interface ApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
  meta?: PaginationMeta;
  errors?: Record<string, string[]>;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: UserRole;
}

export interface ProductFilterQuery {
  page?: number;
  limit?: number;
  category?: string;
  collection?: string;
  minPrice?: number;
  maxPrice?: number;
  size?: string;
  color?: string;
  inStock?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'best_selling';
  search?: string;
}

export interface CheckoutSummary {
  subtotal: number;
  deliveryCharge: number;
  discount: number;
  totalAmount: number;
  freeDeliveryThreshold: number;
}

export interface PaymentInitResponse {
  provider: PaymentProvider;
  paymentId: string;
  amount: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayKeyId?: string;
}

export interface OrderTrackingInfo {
  orderNumber: string;
  trackingCode: string;
  orderStatus: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}
