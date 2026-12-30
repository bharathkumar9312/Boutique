import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from './auth';
import { AppError } from '@/utils/AppError';
import type { UserRole } from '@boutique/shared';

export function requireRoles(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401));
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new AppError('Insufficient permissions for this resource', 403));
    }
    return next();
  };
}

export const requireAdmin = requireRoles('ADMIN', 'SUPER_ADMIN', 'STAFF');
export const requireSuperAdmin = requireRoles('SUPER_ADMIN');
export const requireCustomer = requireRoles('CUSTOMER');
