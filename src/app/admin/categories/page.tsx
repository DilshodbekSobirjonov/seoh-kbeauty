import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export default async function AdminCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { createdAt: 'desc' }
  });

  async function createCategory(formData: FormData) {
    'use server';
    const name = formData.get('name') as string;
    const slug = formData.get('slug') as string;
    const description = formData.get('description') as string;

    await prisma.category.create({
      data: { name, slug, description }
    });
    revalidatePath('/admin/categories');
  }

  return (
    <div>
      <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Manage Categories</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-6 border border-brand-black/5 shadow-sm">
            <h2 className="text-xl font-serif text-brand-black mb-4">Add Category</h2>
            <form action={createCategory} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Name</label>
                <input required name="name" type="text" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Slug (URL)</label>
                <input required name="slug" type="text" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold" />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Description</label>
                <textarea name="description" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold h-20"></textarea>
              </div>
              <button type="submit" className="w-full bg-brand-black text-cream py-3 uppercase tracking-widest text-sm font-semibold hover:bg-gold transition-colors">
                Add Category
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white border border-brand-black/5 shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
                  <th className="p-4">Name</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Created</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(cat => (
                  <tr key={cat.id} className="border-b border-brand-black/5 hover:bg-cream/30 text-sm">
                    <td className="p-4 font-medium text-brand-black">{cat.name}</td>
                    <td className="p-4 text-brand-black/70">{cat.slug}</td>
                    <td className="p-4 text-brand-black/70">{cat.createdAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
