export function formatPrice(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  if (Number.isNaN(num)) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getEffectivePrice(price: number | string, offerPrice?: number | string | null): number {
  const reg = Number(price);
  const offer = offerPrice != null ? Number(offerPrice) : null;
  return offer != null && offer < reg ? offer : reg;
}

const COLOR_HEX_MAP: Record<string, string> = {
  black: '#1A1A1A',
  charcoal: '#363636',
  white: '#FFFFFF',
  ivory: '#FFFFF0',
  cream: '#F5EFE6',
  'off white': '#FAF8F5',
  beige: '#D9CBB8',
  sand: '#D8CAB8',
  taupe: '#8B7D72',
  brown: '#6B4423',
  espresso: '#3B2820',
  coffee: '#4B3621',
  red: '#C81E1E',
  crimson: '#9E1B32',
  maroon: '#6E1423',
  burgundy: '#660022',
  wine: '#722F37',
  rust: '#B7410E',
  coral: '#E87461',
  peach: '#F4B89B',
  pink: '#E88DA3',
  rose: '#C96A7B',
  blush: '#D89E96',
  magenta: '#B02678',
  orange: '#D96B27',
  yellow: '#E6B800',
  mustard: '#C9972C',
  gold: '#C9A24B',
  'antique gold': '#B08D3B',
  green: '#2E6F40',
  emerald: '#1E6B52',
  'forest green': '#1F4D36',
  olive: '#6B7B3A',
  sage: '#8FA38B',
  mint: '#98D4BB',
  teal: '#1F7A7A',
  turquoise: '#30B5B5',
  blue: '#2563EB',
  'royal blue': '#1D4ED8',
  'sky blue': '#60A5FA',
  navy: '#1B2A4A',
  purple: '#6B21A8',
  violet: '#7C3AED',
  lavender: '#B8A9C9',
  plum: '#5B234A',
  grey: '#8C8C8C',
  gray: '#8C8C8C',
  silver: '#C0C0C0',
};

export function resolveColorHex(colorName: string, colorHex?: string | null): string {
  if (colorHex && /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(colorHex.trim())) {
    return colorHex.trim();
  }
  const normalized = colorName.trim().toLowerCase();
  if (COLOR_HEX_MAP[normalized]) {
    return COLOR_HEX_MAP[normalized];
  }
  for (const [key, hex] of Object.entries(COLOR_HEX_MAP)) {
    if (normalized.includes(key)) {
      return hex;
    }
  }
  return '#D6CFC7';
}
