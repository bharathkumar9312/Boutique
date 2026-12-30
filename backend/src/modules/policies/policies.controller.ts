import { Request, Response } from 'express';
import * as policiesService from './policies.service';

export async function list(_req: Request, res: Response) {
  const data = await policiesService.listPolicies();
  res.json({ success: true, data });
}

export async function getBySlug(req: Request, res: Response) {
  const data = await policiesService.getPolicyBySlug(String(req.params.slug));
  res.json({ success: true, data });
}

export async function upsert(req: Request, res: Response) {
  const data = await policiesService.upsertPolicy(String(req.params.slug), req.body);
  res.json({ success: true, data, message: 'Policy saved' });
}
