import { prisma } from '@/config/prisma';

export async function getDeliverySettings() {
  let settings = await prisma.deliverySetting.findFirst();
  if (!settings) {
    settings = await prisma.deliverySetting.create({
      data: {
        flatDeliveryCharge: 99,
        freeDeliveryThreshold: 1999,
        isFreeDeliveryEnabled: true,
        estimatedDaysMin: 3,
        estimatedDaysMax: 7,
      },
    });
  }
  return settings;
}

export async function updateDeliverySettings(data: {
  flatDeliveryCharge: number;
  freeDeliveryThreshold: number;
  isFreeDeliveryEnabled: boolean;
  estimatedDaysMin?: number;
  estimatedDaysMax?: number;
  pinCodeConfig?: Record<string, unknown> | null;
}) {
  const current = await getDeliverySettings();
  return prisma.deliverySetting.update({
    where: { id: current.id },
    data: data as any,
  });
}

export function calculateDeliveryCharge(
  subtotal: number,
  settings: {
    flatDeliveryCharge: unknown;
    freeDeliveryThreshold: unknown;
    isFreeDeliveryEnabled: boolean;
  }
): number {
  if (settings.isFreeDeliveryEnabled && subtotal >= Number(settings.freeDeliveryThreshold)) {
    return 0;
  }
  return Number(settings.flatDeliveryCharge);
}
