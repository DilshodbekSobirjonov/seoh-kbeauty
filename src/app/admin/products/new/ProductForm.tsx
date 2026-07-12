'use client';

import { useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Category {
  id: string;
  name: string;
}

export default function ProductForm({ categories, createProductAction }: { categories: Category[], createProductAction: (formData: FormData) => Promise<void> }) {
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [isPending, setIsPending] = useState(false);
  const router = useRouter();

  // Helper to generate URL-friendly slug
  const handleNameChange = (val: string) => {
    setName(val);
    const generatedSlug = val
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setSlug(generatedSlug);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      await createProductAction(formData);
      router.push('/admin/products');
      router.refresh();
    } catch (err) {
      console.error(err);
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <a href="/admin/products" className="text-zinc-400 hover:text-zinc-100 p-2 rounded-md hover:bg-zinc-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </a>
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">Add Product</h1>
          <p className="text-xs text-zinc-500 font-sans">Create a new item in your store catalog.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-lg p-6 space-y-6 shadow-sm">
        {/* Row 1: Name and Slug */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Product Name</label>
            <input
              required
              name="name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Advanced Snail 96 Mucin Power Essence"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="text-xs font-medium text-zinc-400">URL Slug</label>
              <span className="text-[10px] text-zinc-500 font-mono">(auto-generated)</span>
            </div>
            <input
              required
              name="slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g. advanced-snail-96-mucin"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors font-mono"
            />
          </div>
        </div>

        {/* Row 2: Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Description</label>
          <textarea
            required
            name="description"
            placeholder="Describe the product benefits, active ingredients, and usage instructions..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors h-28 resize-none"
          />
        </div>

        {/* Row 3: Pricing, Stock, Category */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Price (MAD)</label>
            <input
              required
              name="price"
              type="number"
              step="0.01"
              placeholder="0.00"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Stock Quantity</label>
            <input
              required
              name="stock"
              type="number"
              placeholder="100"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Category</label>
            <select
              required
              name="categoryId"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors cursor-pointer"
            >
              {categories.map(cat => (
                <option key={cat.id} value={cat.id} className="bg-zinc-900 text-zinc-100">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 4: Image URL and Skin Concern */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Image URL</label>
            <input
              name="imageUrl"
              type="url"
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Skin Concern Tag (Optional)</label>
            <input
              name="skinConcern"
              type="text"
              placeholder="e.g. Acne, Hydration, Brightening"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
          <a
            href="/admin/products"
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-zinc-900 transition-colors"
          >
            Cancel
          </a>
          <button
            type="submit"
            disabled={isPending}
            className="bg-zinc-100 hover:bg-zinc-200 text-zinc-950 font-medium text-xs px-5 py-2 rounded-md transition-colors flex items-center gap-2 disabled:opacity-50"
          >
            {isPending ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Product'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
