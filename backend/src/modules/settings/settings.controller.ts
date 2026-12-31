import { Request, Response } from 'express';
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
