import { prisma } from '@/config/prisma';

export async function getWebsiteSettingsRaw() {
  let settings = await prisma.websiteSetting.findFirst();
  if (!settings) {
    settings = await prisma.websiteSetting.create({ data: {} });
  }
  return settings;
}

export async function getWebsiteSettings() {
  const settings = await getWebsiteSettingsRaw();
  const { smtpAppPassword, ...safe } = settings;
  return {
    ...safe,
    isSmtpConfigured: Boolean(settings.smtpUser && smtpAppPassword),
  };
}

export async function updateWebsiteSettings(data: Record<string, unknown>) {
  const current = await getWebsiteSettingsRaw();
  const payload = { ...data };
  // Do not overwrite existing app password if submitted blank
  if (payload.smtpAppPassword === '' || payload.smtpAppPassword === undefined) {
    delete payload.smtpAppPassword;
  }
  if (payload.smtpUser === '') {
    payload.smtpUser = null;
  }

  const updated = await prisma.websiteSetting.update({
    where: { id: current.id },
    data: payload as any,
  });

  const { smtpAppPassword, ...safe } = updated;
  return {
    ...safe,
    isSmtpConfigured: Boolean(updated.smtpUser && smtpAppPassword),
  };
}
