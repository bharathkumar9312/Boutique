import { Request, Response } from 'express';
import * as reviewsService from './reviews.service';

export async function listPublic(_req: Request, res: Response) {
  const data = await reviewsService.listPublicReviews();
  res.json({ success: true, data });
}

export async function listAdmin(_req: Request, res: Response) {
  const data = await reviewsService.listAllReviewsAdmin();
  res.json({ success: true, data });
}

export async function create(req: Request, res: Response) {
  const data = await reviewsService.createReview(req.body);
  res.status(201).json({ success: true, data });
}

export async function update(req: Request, res: Response) {
  const data = await reviewsService.updateReview(String(req.params.id), req.body);
  res.json({ success: true, data });
}

export async function remove(req: Request, res: Response) {
  const data = await reviewsService.deleteReview(String(req.params.id));
  res.json({ success: true, data });
}
