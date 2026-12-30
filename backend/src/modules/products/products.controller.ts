import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import { generateCloudinaryUploadSignature } from '@/config/cloudinary';
import * as productsService from './products.service';

export async function listPublic(req: Request, res: Response) {
  const result = await productsService.listStorefrontProducts(req.query);
  res.json({ success: true, data: result.items, meta: result.meta });
}

export async function trending(req: Request, res: Response) {
  const limit = req.query.limit ? Number(req.query.limit) : 8;
  const data = await productsService.getTrendingProducts(limit);
  res.json({ success: true, data });
}

export async function getBySlug(req: Request, res: Response) {
  const data = await productsService.getProductBySlug(String(req.params.slug));
  res.json({ success: true, data });
}

export async function listAdmin(req: Request, res: Response) {
  const result = await productsService.listAdminProducts(req.query);
  res.json({ success: true, data: result.items, meta: result.meta, summary: result.summary });
}

export async function getAdminById(req: Request, res: Response) {
  const data = await productsService.getAdminProductById(String(req.params.id));
  res.json({ success: true, data });
}

export async function create(req: AuthenticatedRequest, res: Response) {
  const data = await productsService.createProduct(req.body, req.user?.id);
  res.status(201).json({ success: true, data, message: 'Product created' });
}

export async function update(req: Request, res: Response) {
  const data = await productsService.updateProduct(String(req.params.id), req.body);
  res.json({ success: true, data, message: 'Product updated' });
}

export async function archive(req: Request, res: Response) {
  const data = await productsService.archiveProduct(String(req.params.id));
  res.json({ success: true, data, message: 'Product archived' });
}

export async function uploadSignature(_req: Request, res: Response) {
  const data = generateCloudinaryUploadSignature();
  res.json({ success: true, data });
}
