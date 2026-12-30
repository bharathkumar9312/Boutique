import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { validate } from '@/middleware/validate';
import * as cartController from './cart.controller';
import { addToCartSchema, updateCartItemSchema } from './cart.validator';

const router = Router();

router.use(authenticate);
router.get('/', asyncHandler(cartController.getCart));
router.post('/items', validate({ body: addToCartSchema }), asyncHandler(cartController.addItem));
router.patch('/items/:itemId', validate({ body: updateCartItemSchema }), asyncHandler(cartController.updateItem));
router.delete('/items/:itemId', asyncHandler(cartController.removeItem));
router.delete('/', asyncHandler(cartController.clear));

export default router;
