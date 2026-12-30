import { z } from 'zod';

export const updateDeliverySettingsSchema = z.object({
  flatDeliveryCharge: z.coerce.number().min(0).max(50000),
  freeDeliveryThreshold: z.coerce.number().min(0).max(500000),
  isFreeDeliveryEnabled: z.boolean(),
  estimatedDaysMin: z.coerce.number().int().min(1).max(30).optional(),
  estimatedDaysMax: z.coerce.number().int().min(1).max(45).optional(),
  pinCodeConfig: z.record(z.unknown()).nullable().optional(),
});
