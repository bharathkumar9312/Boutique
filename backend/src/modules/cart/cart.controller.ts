import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as cartService from './cart.service';

export async function getCart(req: AuthenticatedRequest, res: Response) {
  const data = await cartService.getOrCreateCart(req.user!.id);
  res.json({ success: true, data });
}

export async function addItem(req: AuthenticatedRequest, res: Response) {
  const data = await cartService.addItemToCart(req.user!.id, req.body);
  res.status(201).json({ success: true, data, message: 'Added to bag' });
}

export async function updateItem(req: AuthenticatedRequest, res: Response) {
  const data = await cartService.updateCartItem(req.user!.id, String(req.params.itemId), req.body);
  res.json({ success: true, data, message: 'Bag updated' });
}

export async function removeItem(req: AuthenticatedRequest, res: Response) {
  const data = await cartService.removeCartItem(req.user!.id, String(req.params.itemId));
  res.json({ success: true, data, message: 'Item removed from bag' });
}

export async function clear(req: AuthenticatedRequest, res: Response) {
  const data = await cartService.clearCart(req.user!.id);
  res.json({ success: true, data, message: 'Bag cleared' });
}
