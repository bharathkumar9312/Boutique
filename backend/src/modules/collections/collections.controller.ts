import { Request, Response } from 'express';
import * as collectionsService from './collections.service';

export async function listPublic(_req: Request, res: Response) {
  const data = await collectionsService.listPublicCollections();
  res.json({ success: true, data });
}

export async function listAdmin(_req: Request, res: Response) {
  const data = await collectionsService.listAdminCollections();
  res.json({ success: true, data });
}

export async function getBySlug(req: Request, res: Response) {
  const data = await collectionsService.getCollectionBySlug(String(req.params.slug));
  res.json({ success: true, data });
}

export async function create(req: Request, res: Response) {
  const data = await collectionsService.createCollection(req.body);
  res.status(201).json({ success: true, data, message: 'Collection created' });
}

export async function update(req: Request, res: Response) {
  const data = await collectionsService.updateCollection(String(req.params.id), req.body);
  res.json({ success: true, data, message: 'Collection updated' });
}

export async function addProducts(req: Request, res: Response) {
  const data = await collectionsService.addProductsToCollection(String(req.params.id), req.body.productIds);
  res.json({ success: true, data, message: 'Products added to collection' });
}

export async function removeProduct(req: Request, res: Response) {
  await collectionsService.removeProductFromCollection(String(req.params.id), String(req.params.productId));
  res.json({ success: true, message: 'Product removed from collection' });
}
