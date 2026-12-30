import { z } from 'zod';

export const createAdminUserSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  phone: z.string().trim().min(10).max(15).optional(),
  password: z.string().min(8).max(100),
  role: z.enum(['ADMIN', 'STAFF', 'SUPER_ADMIN']),
});

export const updateAdminUserStatusSchema = z.object({
  isActive: z.boolean(),
});
