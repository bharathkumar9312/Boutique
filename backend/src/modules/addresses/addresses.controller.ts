import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as addressesService from './addresses.service';

export async function list(req: AuthenticatedRequest, res: Response) {
  const data = await addressesService.listUserAddresses(req.user!.id);
  res.json({ success: true, data });
}

export async function create(req: AuthenticatedRequest, res: Response) {
  const data = await addressesService.createAddress(req.user!.id, req.body);
  res.status(201).json({ success: true, data, message: 'Address saved' });
}

export async function update(req: AuthenticatedRequest, res: Response) {
  const data = await addressesService.updateAddress(req.user!.id, String(req.params.id), req.body);
  res.json({ success: true, data, message: 'Address updated' });
}

export async function remove(req: AuthenticatedRequest, res: Response) {
  await addressesService.deleteAddress(req.user!.id, String(req.params.id));
  res.json({ success: true, message: 'Address deleted' });
}
