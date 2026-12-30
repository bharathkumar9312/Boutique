import { Request, Response } from 'express';
import * as faqsService from './faqs.service';

export async function listPublic(req: Request, res: Response) {
  const target = typeof req.query.target === 'string' ? req.query.target : undefined;
  const data = await faqsService.listPublicFaqs(target);
  res.json({ success: true, data });
}

export async function listAdmin(_req: Request, res: Response) {
  const data = await faqsService.listAllFaqsAdmin();
  res.json({ success: true, data });
}

export async function create(req: Request, res: Response) {
  const data = await faqsService.createFaq(req.body);
  res.status(201).json({ success: true, data });
}

export async function update(req: Request, res: Response) {
  const data = await faqsService.updateFaq(String(req.params.id), req.body);
  res.json({ success: true, data });
}

export async function remove(req: Request, res: Response) {
  const data = await faqsService.deleteFaq(String(req.params.id));
  res.json({ success: true, data });
}
