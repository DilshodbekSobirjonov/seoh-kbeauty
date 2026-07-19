import { revalidatePath } from 'next/cache';
import { Pencil, Tag } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';
import { slugify } from '@/lib/slug';

export default async function AdminCategories() {
  await requireAuth();
  const categories = await prisma.category.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } });

  async function saveCategory(id: string | null, _state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const name = String(formData.get('name') || '').trim().slice(0, 100);
      const description = String(formData.get('description') || '').trim().slice(0, 500) || null;
      if (name.length < 2) return { error: 'Category name is required.' };
      const slug = slugify(name);
      if (!slug) return { error: 'Category name must contain letters or numbers.' };
      const data = { name, slug, description };
      if (id) await prisma.category.update({ where: { id }, data });
      else await prisma.category.create({ data });
      revalidatePath('/admin/categories'); revalidatePath('/fr/shop'); revalidatePath('/en/shop'); revalidatePath('/ar/shop');
      return { success: true, message: id ? 'Category changes saved.' : 'Category created successfully.' };
    } catch (error) {
      if (error instanceof Error && error.message.includes('Unique constraint')) return { error: 'A category with this name already exists.' };
      console.error('Save category failed:', error);
      return { error: 'Unable to save the category.' };
    }
  }

  async function deleteCategory(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const category = await prisma.category.findUniqueOrThrow({ where: { id }, include: { _count: { select: { products: true } } } });
      if (category._count.products > 0) return { error: 'Move products before deleting this category.' };
      await prisma.category.delete({ where: { id } });
      revalidatePath('/admin/categories');
      return { success: true, message: 'Category deleted.' };
    } catch (error) {
      console.error('Delete category failed:', error);
      return { error: 'Unable to delete the category. Refresh and try again.' };
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#1E1E1E] pb-5"><h1 className="text-2xl font-semibold text-zinc-100">Categories</h1><p className="mt-1 text-xs text-zinc-500">Create, edit, and safely remove catalog groups.</p></div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <AdminActionForm action={saveCategory.bind(null, null)} resetOnSuccess successMessage="Category created successfully." className="admin-card sticky top-24 h-fit space-y-4 p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-zinc-100"><Tag className="h-4 w-4 text-[#C9A84C]" />Add category</h2>
          <input required name="name" maxLength={100} placeholder="Category name" className="admin-input w-full" />
          <textarea name="description" maxLength={500} placeholder="Short description" className="admin-input h-24 w-full resize-none" />
          <AdminSubmitButton idleLabel="Create category" pendingLabel="Creating…" className="admin-btn-primary w-full justify-center" />
        </AdminActionForm>
        <div className="space-y-3 lg:col-span-2">
          {categories.map((category) => (
            <details key={category.id} className="admin-card group p-4">
              <summary className="flex cursor-pointer list-none items-center gap-4"><div className="admin-stat-icon bg-[rgba(201,168,76,0.12)]"><Tag className="h-4 w-4 text-[#C9A84C]" /></div><div className="min-w-0 flex-1"><p className="font-semibold text-zinc-100">{category.name}</p><p className="text-[10px] font-mono text-zinc-600">{category.slug} · {category._count.products} products</p></div><Pencil className="h-4 w-4 text-zinc-600 group-open:text-[#C9A84C]" /></summary>
              <AdminActionForm action={saveCategory.bind(null, category.id)} successMessage="Category changes saved." className="mt-5 space-y-3 border-t border-zinc-900 pt-5"><input required name="name" defaultValue={category.name} className="admin-input w-full" /><textarea name="description" defaultValue={category.description || ''} className="admin-input h-20 w-full resize-none" /><AdminSubmitButton idleLabel="Save changes" pendingLabel="Saving…" /></AdminActionForm>
              {category._count.products === 0 ? <AdminActionForm action={deleteCategory.bind(null, category.id)} className="mt-3 flex justify-end"><ConfirmSubmitButton message="Permanently delete this category?" /></AdminActionForm> : <p className="mt-3 text-right text-[10px] text-zinc-600">Cannot delete while products use this category.</p>}
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
