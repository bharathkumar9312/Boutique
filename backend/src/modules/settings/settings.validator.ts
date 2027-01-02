import { z } from 'zod';

export const updateWebsiteSettingsSchema = z.object({
  brandName: z.string().trim().min(2).max(120).optional(),
  tagline: z.string().trim().max(200).optional(),
  description: z.string().trim().max(1000).optional(),
  logoUrl: z.string().url().nullable().optional().or(z.literal('')),
  contactPhone: z.string().trim().max(30).optional(),
  contactEmail: z.string().trim().email().optional(),
  whatsappNumber: z.string().trim().max(20).optional(),
  instagramHandle: z.string().trim().max(80).optional(),
  instagramUrl: z.string().url().optional().or(z.literal('')),
  shopAddress: z.string().trim().max(400).optional(),
  googleMapsUrl: z.string().url().optional().or(z.literal('')),
  heroTitle: z.string().trim().max(150).optional(),
  heroSubtitle: z.string().trim().max(300).optional(),
  heroImageUrl: z.string().url().nullable().optional().or(z.literal('')),
  aboutBannerImageUrl: z.string().url().nullable().optional().or(z.literal('')),
  ogImageUrl: z.string().url().nullable().optional().or(z.literal('')),
  promoBannerText: z.string().trim().max(200).optional(),
  defaultSeoTitle: z.string().trim().max(120).optional(),
  defaultSeoDesc: z.string().trim().max(320).optional(),
  gaMeasurementId: z.string().trim().max(50).nullable().optional(),
  gscVerificationTag: z.string().trim().max(100).nullable().optional(),
  smtpUser: z.string().trim().email().nullable().optional().or(z.literal('')),
  smtpAppPassword: z.string().trim().max(500).nullable().optional().or(z.literal('')),
});

export const updateBannersSchema = z.object({
  heroImageUrl: z.string().url().nullable().optional().or(z.literal('')),
  aboutBannerImageUrl: z.string().url().nullable().optional().or(z.literal('')),
  ogImageUrl: z.string().url().nullable().optional().or(z.literal('')),
});

export const updateEmailSettingsSchema = z.object({
  smtpUser: z.string().trim().email().nullable().optional().or(z.literal('')),
  smtpAppPassword: z.string().trim().max(500).nullable().optional().or(z.literal('')),
});

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid contact number').max(20),
  message: z.string().trim().max(1000).optional(),
});
