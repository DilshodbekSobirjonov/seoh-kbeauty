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
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-2 border-b border-neutral-900 pb-6">
        <h1 className="text-3xl font-serif text-white tracking-widest">Manage Categories</h1>
        <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Store Taxonomy</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Category Form */}
        <div className="lg:col-span-1">
          <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl sticky top-8">
            <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-4 mb-6">Add New Category</h2>
            <form action={createCategory} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Category Name</label>
                <input required name="name" type="text" placeholder="e.g. Cleansers" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Slug (URL)</label>
                <input required name="slug" type="text" placeholder="e.g. cleansers" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Description</label>
                <textarea name="description" placeholder="Brief description of the category..." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all h-24 resize-none"></textarea>
              </div>
              <button type="submit" className="w-full bg-white text-black py-4 rounded-xl uppercase tracking-widest text-[10px] font-mono font-bold hover:bg-neutral-200 active:scale-95 transition-all mt-4">
                Create Category
              </button>
            </form>
          </div>
        </div>

        {/* Categories List */}
        <div className="lg:col-span-2">
          <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                  <th className="p-5 font-semibold">Name</th>
                  <th className="p-5 font-semibold">Slug</th>
                  <th className="p-5 font-semibold">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900">
                {categories.map(cat => (
                  <tr key={cat.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                    <td className="p-5 font-medium text-neutral-200">{cat.name}</td>
                    <td className="p-5 font-mono text-xs text-neutral-500 group-hover:text-[#cca43b] transition-colors">{cat.slug}</td>
                    <td className="p-5 text-neutral-500 text-xs">{cat.createdAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {categories.length === 0 && (
              <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No categories found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
