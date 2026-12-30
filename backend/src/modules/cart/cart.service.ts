import { prisma } from '@/config/prisma';
import { AppError } from '@/utils/AppError';

function getEffectiveUnitPrice(price: unknown, offerPrice: unknown): number {
  const reg = Number(price);
  const offer = offerPrice != null ? Number(offerPrice) : null;
  return offer != null && offer < reg ? offer : reg;
}

export async function getOrCreateCart(userId: string) {
  let cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
        include: {
          product: {
            include: {
              images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
              variants: { where: { isActive: true } },
            },
          },
          variant: true,
        },
      },
    },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
                variants: { where: { isActive: true } },
              },
            },
            variant: true,
          },
        },
      },
    });
  }

  let totalQuantity = 0;
  let subtotal = 0;

  const formattedItems = cart.items.map((item) => {
    const unitPrice = getEffectiveUnitPrice(item.product.price, item.product.offerPrice);
    const lineSubtotal = Number((unitPrice * item.quantity).toFixed(2));
    totalQuantity += item.quantity;
    subtotal += lineSubtotal;

    return {
      id: item.id,
      productId: item.productId,
      variantId: item.variantId,
      productName: item.product.name,
      slug: item.product.slug,
      sku: item.product.sku,
      variantSku: item.variant.variantSku,
      size: item.variant.size,
      color: item.variant.color,
      availableStock: item.variant.stock,
      imageUrl: item.product.images[0]?.url ?? null,
      unitPrice,
      quantity: item.quantity,
      lineSubtotal,
      availableVariants: item.product.variants,
    };
  });

  return {
    id: cart.id,
    items: formattedItems,
    totalQuantity,
    subtotal: Number(subtotal.toFixed(2)),
  };
}

export async function addItemToCart(
  userId: string,
  input: { productId: string; variantId: string; quantity: number }
) {
  const variant = await prisma.productVariant.findFirst({
    where: {
      id: input.variantId,
      productId: input.productId,
      isActive: true,
      product: { isActive: true, isArchived: false },
    },
  });

  if (!variant) {
    throw new AppError('Selected product variant is unavailable', 404);
  }

  if (variant.stock < 1) {
    throw new AppError('This variant is currently out of stock', 400);
  }

  const cart = await prisma.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });

  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_variantId: { cartId: cart.id, variantId: input.variantId } },
  });

  const desiredQty = (existingItem?.quantity ?? 0) + input.quantity;
  if (desiredQty > variant.stock) {
    throw new AppError(`Only ${variant.stock} unit(s) available in stock`, 400);
  }

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: desiredQty },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        cartId: cart.id,
        productId: input.productId,
        variantId: input.variantId,
        quantity: desiredQty,
      },
    });
  }

  return getOrCreateCart(userId);
}

export async function updateCartItem(
  userId: string,
  itemId: string,
  input: { variantId?: string; quantity?: number }
) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found', 404);

  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });
  if (!item) throw new AppError('Cart item not found', 404);

  const targetVariantId = input.variantId ?? item.variantId;
  const targetQuantity = input.quantity ?? item.quantity;

  const variant = await prisma.productVariant.findFirst({
    where: {
      id: targetVariantId,
      productId: item.productId,
      isActive: true,
    },
  });
  if (!variant) {
    throw new AppError('Selected variant is unavailable', 404);
  }

  if (targetQuantity > variant.stock) {
    throw new AppError(`Only ${variant.stock} unit(s) available in stock`, 400);
  }

  if (targetVariantId !== item.variantId) {
    const duplicate = await prisma.cartItem.findUnique({
      where: { cartId_variantId: { cartId: cart.id, variantId: targetVariantId } },
    });

    if (duplicate) {
      const mergedQty = duplicate.quantity + targetQuantity;
      if (mergedQty > variant.stock) {
        throw new AppError(`Only ${variant.stock} unit(s) available in stock`, 400);
      }
      await prisma.$transaction([
        prisma.cartItem.update({
          where: { id: duplicate.id },
          data: { quantity: mergedQty },
        }),
        prisma.cartItem.delete({ where: { id: item.id } }),
      ]);
      return getOrCreateCart(userId);
    }
  }

  await prisma.cartItem.update({
    where: { id: item.id },
    data: { variantId: targetVariantId, quantity: targetQuantity },
  });

  return getOrCreateCart(userId);
}

export async function removeCartItem(userId: string, itemId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (!cart) throw new AppError('Cart not found', 404);

  await prisma.cartItem.deleteMany({
    where: { id: itemId, cartId: cart.id },
  });

  return getOrCreateCart(userId);
}

export async function clearCart(userId: string) {
  const cart = await prisma.cart.findUnique({ where: { userId } });
  if (cart) {
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  }
  return getOrCreateCart(userId);
}
