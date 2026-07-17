import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import ProductForm from './ProductForm';

export default async function NewProductPage() {
  const categories = await prisma.category.findMany({
    select: { id: true, name: true }
  });
  const brands = await prisma.brand.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' }
  });

  async function createProduct(formData: FormData) {
    'use server';
    await requireAuth();
    const name = formData.get('name') as string;
    const slug = formData.get('slug') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const stock = parseInt(formData.get('stock') as string);
    const skinConcern = formData.get('skinConcern') as string;
    const categoryId = formData.get('categoryId') as string;
    const brandId = formData.get('brandId') as string;
    const imageUrl = formData.get('imageUrl') as string;

    await prisma.product.create({
      data: {
        name,
        slug,
        description,
        price,
        stock,
        skinConcern,
        categoryId,
        brandId: brandId || null,
        images: imageUrl ? [imageUrl] : [],
      }
    });

    revalidatePath('/admin/products');
  }

  return (
    <ProductForm categories={categories} brands={brands} createProductAction={createProduct} />
  );
}
