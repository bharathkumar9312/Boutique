import { Request, Response } from 'express';
import * as dashboardService from './dashboard.service';

export async function overview(_req: Request, res: Response) {
  const data = await dashboardService.getDashboardOverview();
  res.json({ success: true, data });
}
