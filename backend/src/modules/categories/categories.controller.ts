import { Request, Response } from 'express';
import * as categoriesService from './categories.service';

export async function listPublic(_req: Request, res: Response) {
  const data = await categoriesService.listPublicCategories();
  res.json({ success: true, data });
}

export async function getBySlug(req: Request, res: Response) {
  const data = await categoriesService.getCategoryBySlug(String(req.params.slug));
  res.json({ success: true, data });
}

export async function listAdmin(_req: Request, res: Response) {
  const data = await categoriesService.listAdminCategories();
  res.json({ success: true, data });
}

export async function create(req: Request, res: Response) {
  const data = await categoriesService.createCategory(req.body);
  res.status(201).json({ success: true, data, message: 'Category created' });
}

export async function update(req: Request, res: Response) {
  const data = await categoriesService.updateCategory(String(req.params.id), req.body);
  res.json({ success: true, data, message: 'Category updated' });
}

export async function remove(req: Request, res: Response) {
  const reassignTo = req.query.reassignTo ? String(req.query.reassignTo) : undefined;
  const data = await categoriesService.deleteCategory(String(req.params.id), reassignTo);
  res.json({ success: true, data, message: 'Category deleted' });
}
