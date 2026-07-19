'use client';

import { useRef, useState } from 'react';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import MediaUploadField from '@/components/admin/MediaUploadField';
import { slugify } from '@/lib/slug';
interface Category {
  id: string;
  name: string;
}
interface Brand {
  id: string;
  name: string;
}

interface ProductData {
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  skinConcern: string | null;
  categoryId: string;
  brandId: string | null;
  images: string[];
  isActive: boolean;
}

export default function ProductForm({ categories, brands, saveProductAction, product }: { categories: Category[], brands: Brand[], saveProductAction: (formData: FormData) => Promise<{ success: boolean; error?: string }>, product?: ProductData }) {
  const [name, setName] = useState(product?.name ?? '');
  const [slug, setSlug] = useState(product?.slug ?? '');
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const submittingRef = useRef(false);

  // Helper to generate URL-friendly slug
  const handleNameChange = (val: string) => {
    setName(val);
    setSlug(slugify(val));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setError(null);
    setIsPending(true);
    const formData = new FormData(e.currentTarget);
    try {
      const result = await saveProductAction(formData);
      if (result.success) {
        router.push('/admin/products');
        router.refresh();
      } else {
        setError(result.error || 'Unable to save the product.');
        submittingRef.current = false;
        setIsPending(false);
      }
    } catch (err) {
      console.error(err);
      setError('Unable to save the product.');
      submittingRef.current = false;
      setIsPending(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/admin/products" className="text-zinc-400 hover:text-zinc-100 p-2 rounded-md hover:bg-zinc-900 transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-semibold text-zinc-100">{product ? 'Edit Product' : 'Add Product'}</h1>
          <p className="text-xs text-zinc-500 font-sans">{product ? 'Update this catalog item.' : 'Create a new item in your store catalog.'}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-zinc-950 border border-zinc-900 rounded-lg p-6 space-y-6 shadow-sm">
        {/* Hidden slug input */}
        <input type="hidden" name="slug" value={slug} />

        {error && <p role="alert" className="rounded-lg border border-red-900/50 bg-red-950/30 p-3 text-xs text-red-400">{error}</p>}

        {/* Row 1: Name */}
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

        {/* Row 2: Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Description</label>
          <textarea
            required
            name="description"
            defaultValue={product?.description}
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
              min="0.01"
              defaultValue={product?.price}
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
              min="0"
              step="1"
              defaultValue={product?.stock}
              placeholder="100"
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Category</label>
            <select
              required
              name="categoryId"
              defaultValue={product?.categoryId ?? ''}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors appearance-none"
            >
              <option value="">Select a category</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 4: Brand and Skin Concern */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Brand</label>
            <select
              name="brandId"
              defaultValue={product?.brandId ?? ''}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors appearance-none"
            >
              <option value="">None / Select a brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
          
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400">Skin Concern</label>
            <select
              name="skinConcern"
              defaultValue={product?.skinConcern ?? ''}
              className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors appearance-none"
            >
              <option value="">None / Select</option>
              <option value="Anti-Aging">Anti-Aging</option>
              <option value="Acne">Acne</option>
              <option value="Hydration">Hydration</option>
              <option value="Brightening">Brightening</option>
              <option value="Soothing">Soothing</option>
            </select>
          </div>
        </div>

        <MediaUploadField
          name="imageUrls"
          purpose="product"
          label="Product images"
          accept="image/jpeg,image/png,image/webp,image/avif"
          multiple
          maxFiles={6}
          required
          initialUrls={product?.images}
          help="Upload 1–6 JPG, PNG, WebP, or AVIF files. Square images work best."
        />

        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input name="isActive" type="checkbox" defaultChecked={product?.isActive ?? true} className="h-4 w-4 accent-[#C9A84C]" />
          Visible in the storefront
        </label>

        {/* Submit Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-900">
          <Link
            href="/admin/products"
            className="px-4 py-2 text-xs font-medium text-zinc-400 hover:text-zinc-100 rounded-md hover:bg-zinc-900 transition-colors"
          >
            Cancel
          </Link>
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
              product ? 'Save Changes' : 'Save Product'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
