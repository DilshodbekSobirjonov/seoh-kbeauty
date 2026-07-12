import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

export default async function NewProductPage() {
  const categories = await prisma.category.findMany();

  async function createProduct(formData: FormData) {
    'use server';
    const name = formData.get('name') as string;
    const slug = formData.get('slug') as string;
    const description = formData.get('description') as string;
    const price = parseFloat(formData.get('price') as string);
    const stock = parseInt(formData.get('stock') as string);
    const skinConcern = formData.get('skinConcern') as string;
    const categoryId = formData.get('categoryId') as string;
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
        images: imageUrl ? [imageUrl] : [],
      }
    });

    revalidatePath('/admin/products');
    redirect('/admin/products');
  }

  return (
    <div className="max-w-3xl">
      <div className="mb-8 border-b border-brand-black/10 pb-4 flex items-center gap-4">
        <a href="/admin/products" className="text-brand-black/50 hover:text-gold uppercase tracking-widest text-xs font-bold">← Back</a>
        <h1 className="text-3xl font-serif text-brand-black">Add New Product</h1>
      </div>
      
      <div className="bg-white p-8 border border-brand-black/5 shadow-sm">
        <form action={createProduct} className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Name</label>
              <input required name="name" type="text" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Slug</label>
              <input required name="slug" type="text" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Description</label>
            <textarea required name="description" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold h-32"></textarea>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Price (MAD)</label>
              <input required name="price" type="number" step="0.01" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Stock</label>
              <input required name="stock" type="number" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Category</label>
              <select required name="categoryId" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold bg-white">
                {categories.map(cat => <option key={cat.id} value={cat.id}>{cat.name}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Skin Concern (Optional)</label>
              <input name="skinConcern" type="text" placeholder="e.g. Acne, Dryness" className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Image URL</label>
              <input name="imageUrl" type="url" placeholder="https://..." className="w-full border border-brand-black/20 p-3 text-sm focus:outline-none focus:border-gold" />
            </div>
          </div>

          <div className="pt-6 border-t border-brand-black/10">
            <button type="submit" className="bg-gold text-brand-black px-10 py-4 uppercase tracking-widest text-sm font-bold hover:bg-brand-black hover:text-gold transition-colors">
              Save Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
