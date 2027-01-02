export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  imageUrl?: string | null;
  bannerImageUrl?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  isActive: boolean;
  displayOrder: number;
  _count?: { products: number };
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  bannerUrl?: string | null;
  displayOrder: number;
  isActive: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  _count?: { products: number };
}

export interface ProductImage {
  id: string;
  url: string;
  publicId?: string | null;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  colorHex?: string | null;
  variantSku?: string | null;
  stock: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: string | number;
  offerPrice?: string | number | null;
  categoryId: string;
  category?: { id: string; name: string; slug: string };
  isActive: boolean;
  isFeatured: boolean;
  isNewArrival?: boolean;
  isArchived: boolean;
  setCount?: string | null;
  lowStockThreshold: number;
  seoTitle?: string | null;
  seoDescription?: string | null;
  soldCount: number;
  images: ProductImage[];
  variants: ProductVariant[];
  collections?: Array<{ collection: { id: string; name: string; slug: string } }>;
}

export interface WebsiteSettings {
  id: string;
  brandName: string;
  tagline: string;
  description: string;
  logoUrl?: string | null;
  contactPhone: string;
  contactEmail: string;
  whatsappNumber: string;
  instagramHandle: string;
  instagramUrl: string;
  shopAddress: string;
  googleMapsUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl?: string | null;
  aboutBannerImageUrl?: string | null;
  ogImageUrl?: string | null;
  promoBannerText: string;
  defaultSeoTitle: string;
  defaultSeoDesc: string;
  gaMeasurementId?: string | null;
  gscVerificationTag?: string | null;
}

export interface CartItem {
  id: string;
  productId: string;
  variantId: string;
  productName: string;
  slug: string;
  sku: string;
  variantSku?: string | null;
  size: string;
  color: string;
  availableStock: number;
  imageUrl: string | null;
  unitPrice: number;
  quantity: number;
  lineSubtotal: number;
  availableVariants: ProductVariant[];
}

export interface Cart {
  id: string;
  items: CartItem[];
  totalQuantity: number;
  subtotal: number;
}

export interface FaqRecord {
  id: string;
  target: 'FAQ_PAGE' | 'ABOUT_PAGE';
  section: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface GoogleReviewRecord {
  id: string;
  customerName: string;
  quote: string;
  rating: number;
  imageUrl?: string | null;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface BlogPostRecord {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  content: string;
  coverImageUrl?: string | null;
  authorName: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
}
