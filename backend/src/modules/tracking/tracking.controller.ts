import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as trackingService from './tracking.service';

export async function trackByCode(req: AuthenticatedRequest, res: Response) {
  const data = await trackingService.trackCustomerOrder(
    req.user!.id,
    String(req.params.trackingCode)
  );
  res.json({ success: true, data });
}
