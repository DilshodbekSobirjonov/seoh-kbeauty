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
      <div className="flex flex-col gap-1 border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Categories</h1>
        <p className="text-xs text-zinc-500">Manage your store taxonomy</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Category Form */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-950 p-6 border border-zinc-900 rounded-lg shadow-sm sticky top-8 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Add New Category</h2>
              <p className="text-xs text-zinc-500 mt-1">Create a new classification group.</p>
            </div>
            <form action={createCategory} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Category Name</label>
                <input required name="name" type="text" placeholder="e.g. Cleansers" className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Slug (URL)</label>
                <input required name="slug" type="text" placeholder="e.g. cleansers" className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors font-mono" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Description</label>
                <textarea name="description" placeholder="Brief description of the category..." className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors h-24 resize-none"></textarea>
              </div>
              <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-2.5 rounded-md text-xs font-medium transition-colors">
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
