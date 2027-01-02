import crypto from 'crypto';

export function generateOrderNumber(year = new Date().getFullYear()): string {
  const suffix = crypto.randomInt(100000, 999999);
  return `ORD-${year}-${suffix}`;
}

export function generateTrackingCode(year = new Date().getFullYear()): string {
  const suffix = crypto.randomInt(100000, 999999);
  return `BQ-${year}-${suffix}`;
}

export function formatProductCode(categoryName: string, sequenceNumber: number): string {
  const letters = categoryName.replace(/[^a-zA-Z]/g, '').toUpperCase();
  const prefix = (letters + 'XX').slice(0, 2);
  const num = String(1000 + sequenceNumber).slice(-4);
  return `${prefix}${num}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
