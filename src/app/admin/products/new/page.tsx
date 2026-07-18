import { prisma } from '@/lib/prisma';
import ProductForm from './ProductForm';
import { createProduct } from '../actions';
import { requireAuth } from '@/lib/auth';

export default async function NewProductPage() {
  await requireAuth();
  const categories = await prisma.category.findMany({
    select: { id: true, name: true }
  });
  const brands = await prisma.brand.findMany({
    select: { id: true, name: true },
    orderBy: { name: 'asc' }
  });

  return (
    <ProductForm categories={categories} brands={brands} saveProductAction={createProduct} />
  );
}
