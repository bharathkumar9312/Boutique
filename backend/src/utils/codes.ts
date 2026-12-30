import crypto from 'crypto';

export function generateOrderNumber(year = new Date().getFullYear()): string {
  const suffix = crypto.randomInt(100000, 999999);
  return `ORD-${year}-${suffix}`;
}

export function generateTrackingCode(year = new Date().getFullYear()): string {
  const suffix = crypto.randomInt(100000, 999999);
  return `BQ-${year}-${suffix}`;
}

export function formatProductCode(sequenceNumber: number): string {
  return `BQ-${1000 + sequenceNumber}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
