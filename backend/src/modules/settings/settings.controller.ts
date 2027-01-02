import { Request, Response } from 'express';
import { AuthenticatedRequest } from '@/middleware/auth';
import { AppError } from '@/utils/AppError';
import { sendContactEnquiryEmail, sendTestEmail } from '@/utils/mailer';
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
    ...(req.body.ogImageUrl !== undefined
      ? { ogImageUrl: req.body.ogImageUrl || null }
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
  try {
    await sendTestEmail({
      smtpUser,
      smtpAppPassword,
      toEmail,
      brandName: settings.brandName || 'Your Shop Name',
    });
  } catch (err: any) {
    console.error('Test email failed:', err);
    if (err?.code === 'EAUTH' || err?.responseCode === 535) {
      throw new AppError(
        'Gmail rejected the email or App Password (535). Please check your 16-character App Password and save again.',
        400
      );
    }
    throw new AppError(
      `Failed to send test email: ${err?.message || 'SMTP connection error'}`,
      502
    );
  }

  res.json({ success: true, message: `Test email sent to ${toEmail}` });
}

export async function submitContactEnquiry(req: Request, res: Response) {
  const settings = await settingsService.getWebsiteSettingsRaw();
  const smtpUser = settings.smtpUser || env.SMTP_USER;
  const smtpAppPassword = settings.smtpAppPassword || env.SMTP_APP_PASSWORD;

  if (!smtpUser || !smtpAppPassword) {
    throw new AppError('Contact email service is not configured yet.', 503);
  }

  try {
    await sendContactEnquiryEmail({
      smtpUser,
      smtpAppPassword,
      toEmail: 'bharathbharathkumar807@gmail.com',
      brandName: settings.brandName || 'Your Shop Name',
      clientName: req.body.name,
      clientPhone: req.body.phone,
      message: req.body.message,
    });
  } catch (err) {
    console.error('Contact enquiry email failed:', err);
    throw new AppError('Unable to send your enquiry right now. Please try again shortly.', 502);
  }

  res.json({
    success: true,
    message: 'Thank you! Your contact details have been sent. We will reach out shortly.',
  });
}
