import { Request, Response } from 'express';
import * as deliveryService from './delivery.service';

export async function get(_req: Request, res: Response) {
  const data = await deliveryService.getDeliverySettings();
  res.json({ success: true, data });
}

export async function update(req: Request, res: Response) {
  const data = await deliveryService.updateDeliverySettings(req.body);
  res.json({ success: true, data, message: 'Delivery settings updated' });
}
