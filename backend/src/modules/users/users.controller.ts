import { Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as usersService from './users.service';

export async function list(_req: AuthenticatedRequest, res: Response) {
  const data = await usersService.listAdminUsers();
  res.json({ success: true, data });
}

export async function create(req: AuthenticatedRequest, res: Response) {
  const data = await usersService.createAdminUser(req.body);
  res.status(201).json({ success: true, data, message: 'Admin user created' });
}

export async function updateStatus(req: AuthenticatedRequest, res: Response) {
  const data = await usersService.toggleAdminUserStatus(
    String(req.params.id),
    req.body.isActive,
    req.user!.id
  );
  res.json({ success: true, data, message: 'User status updated' });
}
