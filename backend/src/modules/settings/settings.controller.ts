import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import { AppError } from '@/utils/AppError';
import { sendTestEmail } from '@/utils/mailer';
import { env } from '@/config/env';
import * as settingsService from './settings.service';

export async function get(_req: Request, res: Response) {
  const data = await settingsService.getWebsiteSettings();
  res.json({ success: true, data });
}

export async function update(req: Request, res: Response) {
  const data = await settingsService.updateWebsiteSettings(req.body);
  res.json({ success: true, data, message: 'Website settings updated' });
}

export async function updateBanners(req: Request, res: Response) {
  const payload = {
    ...(req.body.heroImageUrl !== undefined
      ? { heroImageUrl: req.body.heroImageUrl || null }
      : {}),
    ...(req.body.aboutBannerImageUrl !== undefined
      ? { aboutBannerImageUrl: req.body.aboutBannerImageUrl || null }
      : {}),
  };
  const data = await settingsService.updateWebsiteSettings(payload);
  res.json({ success: true, data, message: 'Banners updated successfully' });
}

export async function updateEmail(req: Request, res: Response) {
  const data = await settingsService.updateWebsiteSettings({
    smtpUser: req.body.smtpUser,
    smtpAppPassword: req.body.smtpAppPassword,
  });
  res.json({ success: true, data, message: 'Email settings updated successfully' });
}

export async function testEmail(req: AuthenticatedRequest, res: Response) {
  const settings = await settingsService.getWebsiteSettingsRaw();
  const smtpUser = settings.smtpUser || env.SMTP_USER;
  const smtpAppPassword = settings.smtpAppPassword || env.SMTP_APP_PASSWORD;

  if (!smtpUser || !smtpAppPassword) {
    throw new AppError('Please save both Shop From Email and Gmail App Password first.', 400);
  }

  const toEmail = req.user?.email || smtpUser;
  await sendTestEmail({
    smtpUser,
    smtpAppPassword,
    toEmail,
    brandName: settings.brandName || 'Your Shop Name',
  });

  res.json({ success: true, message: `Test email sent to ${toEmail}` });
}
