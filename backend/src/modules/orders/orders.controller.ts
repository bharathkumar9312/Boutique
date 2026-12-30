import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as ordersService from './orders.service';

export async function listMyOrders(req: AuthenticatedRequest, res: Response) {
  const result = await ordersService.listCustomerOrders(req.user!.id, req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}

export async function getMyOrder(req: AuthenticatedRequest, res: Response) {
  const data = await ordersService.getCustomerOrder(req.user!.id, String(req.params.orderNumber));
  res.json({ success: true, data });
}

export async function listAdmin(req: AuthenticatedRequest, res: Response) {
  const result = await ordersService.listAdminOrders(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}

export async function getAdmin(req: AuthenticatedRequest, res: Response) {
  const data = await ordersService.getAdminOrderById(String(req.params.id));
  res.json({ success: true, data });
}

export async function updateStatus(req: AuthenticatedRequest, res: Response) {
  const data = await ordersService.updateOrderStatus(
    String(req.params.id),
    req.body.status,
    req.user!.id,
    req.body.notes,
    req.body.internalNotes
  );
  res.json({ success: true, data, message: 'Order status updated' });
}
