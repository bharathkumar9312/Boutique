import { Request, Response } from 'express';
import { env } from '@/config/env';
import { AuthenticatedRequest } from '@/middleware/auth';
import * as authService from './auth.service';
import { AppError } from '@/utils/AppError';

function setAuthCookies(res: Response, accessToken: string, refreshToken: string) {
  const isCrossSiteHttps = env.APP_URL.startsWith('https://');
  const common = {
    httpOnly: true,
    secure: env.COOKIE_SECURE || isCrossSiteHttps,
    sameSite: (isCrossSiteHttps ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  };

  res.cookie('accessToken', accessToken, {
    ...common,
    maxAge: 15 * 60 * 1000,
  });

  res.cookie('refreshToken', refreshToken, {
    ...common,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res: Response) {
  const isCrossSiteHttps = env.APP_URL.startsWith('https://');
  const common = {
    httpOnly: true,
    secure: env.COOKIE_SECURE || isCrossSiteHttps,
    sameSite: (isCrossSiteHttps ? 'none' : 'lax') as 'none' | 'lax',
    path: '/',
  };
  res.clearCookie('accessToken', common);
  res.clearCookie('refreshToken', common);
}

export async function register(req: Request, res: Response) {
  const result = await authService.registerCustomer(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user: result.user, accessToken: result.accessToken },
  });
}

export async function login(req: Request, res: Response) {
  const result = await authService.loginCustomer(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.json({
    success: true,
    message: 'Login successful',
    data: { user: result.user, accessToken: result.accessToken },
  });
}

export async function adminLogin(req: Request, res: Response) {
  const result = await authService.loginAdmin(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.json({
    success: true,
    message: 'Admin login successful',
    data: { user: result.user, accessToken: result.accessToken },
  });
}

export async function refresh(req: Request, res: Response) {
  const token = (req.cookies?.refreshToken as string | undefined) || (req.body?.refreshToken as string | undefined);
  if (!token) {
    throw new AppError('Refresh token is required', 401);
  }
  const result = await authService.rotateRefreshToken(token);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  res.json({
    success: true,
    data: { user: result.user, accessToken: result.accessToken },
  });
}

export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken as string | undefined;
  await authService.logoutSession(token);
  clearAuthCookies(res);
  res.json({
    success: true,
    message: 'Logged out successfully',
  });
}

export async function forgotPassword(req: Request, res: Response) {
  const result = await authService.requestPasswordReset(req.body.email);
  res.json({
    success: true,
    message: 'If an account exists for this email, password reset instructions have been generated.',
    data: result,
  });
}

export async function resetPassword(req: Request, res: Response) {
  await authService.resetPassword(req.body.token, req.body.password);
  res.json({
    success: true,
    message: 'Password reset successful. Please sign in with your new password.',
  });
}

export async function me(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    throw new AppError('Authentication required', 401);
  }
  const user = await authService.getCurrentUser(req.user.id);
  res.json({
    success: true,
    data: { user },
  });
}
