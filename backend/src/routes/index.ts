import { Router } from 'express';
import authRoutes from '@/modules/auth/auth.routes';
import usersRoutes from '@/modules/users/users.routes';
import addressesRoutes from '@/modules/addresses/addresses.routes';
import categoriesRoutes from '@/modules/categories/categories.routes';
import collectionsRoutes from '@/modules/collections/collections.routes';
import productsRoutes from '@/modules/products/products.routes';
import inventoryRoutes from '@/modules/inventory/inventory.routes';
import cartRoutes from '@/modules/cart/cart.routes';
import deliveryRoutes from '@/modules/delivery/delivery.routes';
import paymentsRoutes from '@/modules/payments/payments.routes';
import ordersRoutes from '@/modules/orders/orders.routes';
import trackingRoutes from '@/modules/tracking/tracking.routes';
import customersRoutes from '@/modules/customers/customers.routes';
import dashboardRoutes from '@/modules/dashboard/dashboard.routes';
import settingsRoutes from '@/modules/settings/settings.routes';
import policiesRoutes from '@/modules/policies/policies.routes';
import faqsRoutes from '@/modules/faqs/faqs.routes';
import reviewsRoutes from '@/modules/reviews/reviews.routes';
import blogsRoutes from '@/modules/blogs/blogs.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
  });
});

router.use('/auth', authRoutes);
router.use('/users', usersRoutes);
router.use('/addresses', addressesRoutes);
router.use('/categories', categoriesRoutes);
router.use('/collections', collectionsRoutes);
router.use('/products', productsRoutes);
router.use('/inventory', inventoryRoutes);
router.use('/cart', cartRoutes);
router.use('/delivery', deliveryRoutes);
router.use('/payments', paymentsRoutes);
router.use('/orders', ordersRoutes);
router.use('/tracking', trackingRoutes);
router.use('/customers', customersRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/settings', settingsRoutes);
router.use('/policies', policiesRoutes);
router.use('/faqs', faqsRoutes);
router.use('/reviews', reviewsRoutes);
router.use('/blogs', blogsRoutes);

export default router;
