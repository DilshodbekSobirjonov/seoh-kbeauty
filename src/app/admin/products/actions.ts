'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { deleteMediaIfOrphaned, MediaReferenceError, validateMediaReferences } from '@/lib/media';
import { slugPattern } from '@/lib/slug';
import type { AdminActionState } from '@/components/admin/AdminActionForm';

const productSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().regex(slugPattern, 'The product name must contain letters or numbers.').max(180),
  description: z.string().trim().min(10).max(10000),
  price: z.coerce.number().positive().max(1_000_000),
  stock: z.coerce.number().int().min(0).max(1_000_000),
  skinConcern: z.string().trim().max(80).nullable(),
  categoryId: z.string().cuid(),
  brandId: z.string().cuid().nullable(),
  isActive: z.boolean(),
  images: z.array(z.string().trim().min(1).max(2048)).min(1).max(6),
});

function parseProduct(formData: FormData) {
  return productSchema.parse({
    name: formData.get('name'),
    slug: formData.get('slug'),
    description: formData.get('description'),
    price: formData.get('price'),
    stock: formData.get('stock'),
    skinConcern: String(formData.get('skinConcern') || '').trim() || null,
    categoryId: formData.get('categoryId'),
    brandId: String(formData.get('brandId') || '').trim() || null,
    isActive: formData.get('isActive') === 'on',
    images: formData.getAll('imageUrls').map(String),
  });
}

function refreshProducts() {
  revalidatePath('/admin/products');
  revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
  revalidatePath('/fr/shop'); revalidatePath('/en/shop'); revalidatePath('/ar/shop');
}

function actionError(error: unknown) {
  if (error instanceof z.ZodError) return error.issues[0]?.message || 'Check the product fields.';
  if (error instanceof MediaReferenceError) return error.message;
  if (error instanceof Error && error.message.includes('Unique constraint')) return 'A product with this slug already exists.';
  console.error('Product action failed:', error);
  return 'Unable to save the product.';
}

export async function createProduct(formData: FormData) {
  try {
    await requireAuth();
    const data = parseProduct(formData);
    await validateMediaReferences(data.images, { kind: 'IMAGE', label: 'product images' });
    await prisma.product.create({ data });
    refreshProducts();
    return { success: true };
  } catch (error) {
    return { success: false, error: actionError(error) };
  }
}

export async function updateProduct(id: string, formData: FormData) {
  try {
    await requireAuth();
    const previous = await prisma.product.findUniqueOrThrow({ where: { id }, select: { images: true } });
    const data = parseProduct(formData);
    await validateMediaReferences(data.images, {
      kind: 'IMAGE',
      legacyUrls: previous.images,
      label: 'product images',
    });
    await prisma.product.update({ where: { id }, data });
    await Promise.all(previous.images.filter((url) => !data.images.includes(url)).map(deleteMediaIfOrphaned));
    refreshProducts();
    revalidatePath(`/admin/products/${id}/edit`);
    return { success: true };
  } catch (error) {
    return { success: false, error: actionError(error) };
  }
}

export async function toggleProduct(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  void _state; void _formData;
  try {
    await requireAuth();
    const product = await prisma.product.findUniqueOrThrow({ where: { id } });
    await prisma.product.update({ where: { id }, data: { isActive: !product.isActive } });
    refreshProducts();
    return { success: true, message: product.isActive ? 'Product hidden.' : 'Product published.' };
  } catch (error) {
    console.error('Toggle product failed:', error);
    return { error: 'Unable to update the product. Refresh and try again.' };
  }
}

export async function archiveOrDeleteProduct(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
  void _state; void _formData;
  try {
    await requireAuth();
    const product = await prisma.product.findUniqueOrThrow({
      where: { id },
      include: {
        productVideos: { select: { videoUrl: true } },
        _count: { select: { orderItems: true } },
      },
    });
    if (product._count.orderItems > 0) {
      await prisma.product.update({ where: { id }, data: { isActive: false } });
    } else {
      await prisma.product.delete({ where: { id } });
      await Promise.all([
        ...product.images,
        ...product.productVideos.map((video) => video.videoUrl),
      ].map(deleteMediaIfOrphaned));
    }
    refreshProducts();
    return { success: true, message: product._count.orderItems > 0 ? 'Product archived.' : 'Product deleted.' };
  } catch (error) {
    console.error('Archive or delete product failed:', error);
    return { error: 'Unable to remove the product. Refresh and try again.' };
  }
}
