import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as inventoryService from './inventory.service';

export async function overview(req: AuthenticatedRequest, res: Response) {
  const data = await inventoryService.getInventoryOverview(req.query);
  res.json({ success: true, data });
}

export async function adjust(req: AuthenticatedRequest, res: Response) {
  const data = await inventoryService.adjustVariantStock(
    req.body.variantId,
    req.body.quantityDelta,
    req.body.reason,
    req.user!.id
  );
  res.json({ success: true, data, message: 'Inventory adjusted successfully' });
}

export async function movements(req: AuthenticatedRequest, res: Response) {
  const result = await inventoryService.listInventoryMovements(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}
