import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const roles = [
    { name: 'CUSTOMER' as const, description: 'Storefront customer' },
    { name: 'ADMIN' as const, description: 'Boutique administrator' },
    { name: 'SUPER_ADMIN' as const, description: 'Full platform administrator' },
    { name: 'STAFF' as const, description: 'Boutique staff member' },
  ];

  for (const r of roles) {
    await prisma.role.upsert({
      where: { name: r.name },
      update: {},
      create: r,
    });
  }

  const superAdminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'SUPER_ADMIN' } });
  const adminRole = await prisma.role.findUniqueOrThrow({ where: { name: 'ADMIN' } });
  const adminPasswordHash = await bcrypt.hash('Admin@123456', 12);
  const ownerPasswordHash = await bcrypt.hash('Owner@123456', 12);

  await prisma.user.upsert({
    where: { email: 'admin@bk.example' },
    update: {},
    create: {
      fullName: 'Super Admin (Bharathkumar)',
      email: 'admin@bk.example',
      phone: '9345733128',
      passwordHash: adminPasswordHash,
      roleId: superAdminRole.id,
    },
  });

  await prisma.user.upsert({
    where: { email: 'owner@bk.example' },
    update: {},
    create: {
      fullName: 'Shop Owner',
      email: 'owner@bk.example',
      phone: '9345733128',
      passwordHash: ownerPasswordHash,
      roleId: adminRole.id,
    },
  });

  const existingDelivery = await prisma.deliverySetting.findFirst();
  if (!existingDelivery) {
    await prisma.deliverySetting.create({
      data: {
        flatDeliveryCharge: 99,
        freeDeliveryThreshold: 1999,
        isFreeDeliveryEnabled: true,
        estimatedDaysMin: 3,
        estimatedDaysMax: 7,
      },
    });
  }

  const existingSite = await prisma.websiteSetting.findFirst();
  if (!existingSite) {
    await prisma.websiteSetting.create({
      data: {
        contactPhone: '9345733128',
        contactEmail: 'harshinicse2003@gmail.com',
        whatsappNumber: '919345733128',
        instagramHandle: 'crazy_r_i_d_e_r_0',
        instagramUrl: 'https://www.instagram.com/crazy_r_i_d_e_r_0/',
        shopAddress: '73, Pettavaithalai, Trichy, Tamil Nadu',
        googleMapsUrl: 'https://maps.google.com/?q=73+Pettavaithalai+Trichy+Tamil+Nadu',
      },
    });
  } else {
    await prisma.websiteSetting.update({
      where: { id: existingSite.id },
      data: {
        contactPhone: '9345733128',
        contactEmail: 'harshinicse2003@gmail.com',
        whatsappNumber: '919345733128',
        instagramHandle: 'crazy_r_i_d_e_r_0',
        instagramUrl: 'https://www.instagram.com/crazy_r_i_d_e_r_0/',
        shopAddress: '73, Pettavaithalai, Trichy, Tamil Nadu',
        googleMapsUrl: 'https://maps.google.com/?q=73+Pettavaithalai+Trichy+Tamil+Nadu',
      },
    });
  }

  const defaultPolicies = [
    {
      slug: 'privacy-policy',
      title: 'Privacy Policy',
      content:
        'We respect your privacy and protect your personal information. Please review and customize this policy with your legal advisor before going live.',
    },
    {
      slug: 'terms-and-conditions',
      title: 'Terms & Conditions',
      content:
        'By accessing and placing orders on this boutique storefront, you agree to these terms. Please review and customize this policy before launch.',
    },
    {
      slug: 'shipping-policy',
      title: 'Shipping Policy',
      content:
        'Orders are dispatched within 1–2 business days and delivered within 3–7 business days. Please review and customize shipping timelines.',
    },
    {
      slug: 'return-and-refund-policy',
      title: 'Return & Refund Policy',
      content:
        'Unused items with original tags may be returned within 7 days of delivery. Please customize return eligibility and refund timelines.',
    },
    {
      slug: 'about-us',
      title: 'About Us',
      content:
        'Your Shop Name celebrates handcrafted textiles, heritage weaves, and contemporary silhouettes.',
    },
  ];

  for (const policy of defaultPolicies) {
    await prisma.policy.upsert({
      where: { slug: policy.slug },
      update: {},
      create: policy,
    });
  }

  const categories = [
    { name: 'Sarees', slug: 'sarees', description: 'Handloom silk, organza, and Banarasi sarees.', displayOrder: 1 },
    { name: 'Kurtis', slug: 'kurtis', description: 'Tailored cotton, chanderi, and festive kurtis.', displayOrder: 2 },
    { name: 'Dresses', slug: 'dresses', description: 'Contemporary boutique silhouettes and occasion dresses.', displayOrder: 3 },
    { name: 'Accessories', slug: 'accessories', description: 'Artisan clutches, dupattas, and statement jewelry.', displayOrder: 4 },
  ];

  const categoryMap: Record<string, string> = {};
  for (const cat of categories) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat,
    });
    categoryMap[cat.slug] = saved.id;
  }

  const collections = [
    {
      name: 'Heritage Festive 2026',
      slug: 'heritage-festive-2026',
      description: 'Handwoven zari silks and festive silhouettes crafted for celebrations.',
      displayOrder: 1,
    },
    {
      name: 'Summer Linen Edit',
      slug: 'summer-linen-edit',
      description: 'Breathable cottons and effortless everyday drape.',
      displayOrder: 2,
    },
  ];

  const collectionMap: Record<string, string> = {};
  for (const col of collections) {
    const saved = await prisma.collection.upsert({
      where: { slug: col.slug },
      update: {},
      create: col,
    });
    collectionMap[col.slug] = saved.id;
  }

  const sampleProducts = [
    {
      name: 'Kanchipuram Crimson Silk Saree',
      slug: 'kanchipuram-crimson-silk-saree',
      sku: 'BQ-1001',
      description: 'Pure mulberry silk saree featuring handwoven gold zari border and rich pallu.',
      price: 8999,
      offerPrice: 7499,
      categoryId: categoryMap['sarees'],
      isFeatured: true,
      soldCount: 15,
      collectionSlugs: ['heritage-festive-2026'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80',
          altText: 'Kanchipuram Crimson Silk Saree drape view',
          isPrimary: true,
          sortOrder: 0,
        },
      ],
      variants: [
        { size: 'Free Size', color: 'Crimson', stock: 12, variantSku: 'BQ-1001-FS-CRM' },
      ],
    },
    {
      name: 'Ivory Chanderi Embroidered Kurti',
      slug: 'ivory-chanderi-embroidered-kurti',
      sku: 'BQ-1002',
      description: 'Lightweight Chanderi silk-cotton kurti with delicate threadwork along the neckline.',
      price: 2899,
      offerPrice: 2399,
      categoryId: categoryMap['kurtis'],
      isFeatured: true,
      soldCount: 12,
      collectionSlugs: ['heritage-festive-2026', 'summer-linen-edit'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=900&q=80',
          altText: 'Ivory Chanderi Embroidered Kurti front view',
          isPrimary: true,
          sortOrder: 0,
        },
      ],
      variants: [
        { size: 'S', color: 'Ivory', stock: 6, variantSku: 'BQ-1002-S-IVR' },
        { size: 'M', color: 'Ivory', stock: 10, variantSku: 'BQ-1002-M-IVR' },
        { size: 'L', color: 'Ivory', stock: 8, variantSku: 'BQ-1002-L-IVR' },
      ],
    },
    {
      name: 'Emerald Pleated Midi Dress',
      slug: 'emerald-pleated-midi-dress',
      sku: 'BQ-1003',
      description: 'Flowy pleated boutique midi dress tailored for evening gatherings and brunches.',
      price: 3999,
      offerPrice: null,
      categoryId: categoryMap['dresses'],
      isFeatured: true,
      soldCount: 4,
      collectionSlugs: ['summer-linen-edit'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=80',
          altText: 'Emerald Pleated Midi Dress full view',
          isPrimary: true,
          sortOrder: 0,
        },
      ],
      variants: [
        { size: 'S', color: 'Emerald', stock: 5, variantSku: 'BQ-1003-S-EMR' },
        { size: 'M', color: 'Emerald', stock: 7, variantSku: 'BQ-1003-M-EMR' },
        { size: 'XL', color: 'Emerald', stock: 4, variantSku: 'BQ-1003-XL-EMR' },
      ],
    },
    {
      name: 'Handcrafted Zardozi Potli Clutch',
      slug: 'handcrafted-zardozi-potli-clutch',
      sku: 'BQ-1004',
      description: 'Artisan velvet potli bag finished with antique gold zardozi embroidery and pearl handle.',
      price: 1799,
      offerPrice: 1499,
      categoryId: categoryMap['accessories'],
      isFeatured: true,
      soldCount: 6,
      collectionSlugs: ['heritage-festive-2026'],
      images: [
        {
          url: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=900&q=80',
          altText: 'Handcrafted Zardozi Potli Clutch',
          isPrimary: true,
          sortOrder: 0,
        },
      ],
      variants: [
        { size: 'Free Size', color: 'Antique Gold', stock: 15, variantSku: 'BQ-1004-FS-GLD' },
      ],
    },
  ];

  for (const prod of sampleProducts) {
    const existing = await prisma.product.findUnique({ where: { slug: prod.slug } });
    if (!existing) {
      await prisma.product.create({
        data: {
          name: prod.name,
          slug: prod.slug,
          sku: prod.sku,
          description: prod.description,
          price: prod.price,
          offerPrice: prod.offerPrice,
          categoryId: prod.categoryId,
          isFeatured: prod.isFeatured,
          soldCount: prod.soldCount,
          images: { create: prod.images },
          variants: { create: prod.variants },
          collections: {
            create: prod.collectionSlugs.map((slug) => ({
              collectionId: collectionMap[slug],
            })),
          },
        },
      });
    }
  }

  console.log('Database seeded successfully (roles, admin user, settings, policies, categories, collections, sample products).');
}

main()
  .catch((err) => {
    console.error('Seed error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
