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
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex items-center gap-4 border-b border-neutral-900 pb-6">
        <a href="/admin/products" className="text-neutral-500 hover:text-[#cca43b] transition-colors p-2 rounded-lg hover:bg-[#cca43b]/10">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        </a>
        <div className="flex flex-col gap-1">
          <h1 className="text-3xl font-serif text-white tracking-widest">Add Product</h1>
          <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">Create new catalog item</p>
        </div>
      </div>
      
      <form action={createProduct} className="space-y-8">
        
        {/* Basic Info */}
        <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl space-y-6">
          <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-3">Basic Information</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Product Name</label>
              <input required name="name" type="text" placeholder="e.g. Advanced Snail 96 Mucin" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">URL Slug</label>
              <input required name="slug" type="text" placeholder="e.g. advanced-snail-96" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Description</label>
            <textarea required name="description" placeholder="Product details and benefits..." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all h-32 resize-none"></textarea>
          </div>
        </div>

        {/* Pricing & Inventory */}
        <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl space-y-6">
          <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-3">Pricing & Inventory</h2>
          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Price (MAD)</label>
              <input required name="price" type="number" step="0.01" placeholder="0.00" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Stock Quantity</label>
              <input required name="stock" type="number" placeholder="0" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Category</label>
              <select required name="categoryId" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all appearance-none cursor-pointer">
                {categories.map(cat => <option key={cat.id} value={cat.id} className="bg-neutral-900 text-white">{cat.name}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Media & Attributes */}
        <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl space-y-6">
          <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-3">Media & Attributes</h2>
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Image URL</label>
              <input name="imageUrl" type="url" placeholder="https://res.cloudinary.com/..." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
              <p className="text-[9px] text-neutral-600 font-mono mt-1">Paste a direct link to the product image.</p>
            </div>
            <div className="space-y-2">
              <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Skin Concern Tag</label>
              <input name="skinConcern" type="text" placeholder="e.g. Acne, Dryness, Anti-aging" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all" />
              <p className="text-[9px] text-neutral-600 font-mono mt-1">Optional. Used for filtering.</p>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button type="submit" className="bg-[#cca43b] text-black px-10 py-4 rounded-xl uppercase tracking-widest text-xs font-mono font-bold hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-[#cca43b]/20">
            Publish Product
          </button>
        </div>
      </form>
    </div>
  );
}
