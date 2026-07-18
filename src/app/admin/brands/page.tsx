import { revalidatePath } from 'next/cache';
import { Pencil, Sparkles } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { deleteMediaIfOrphaned, MediaReferenceError, validateMediaReferences } from '@/lib/media';
import MediaUploadField from '@/components/admin/MediaUploadField';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import { slugify } from '@/lib/slug';

export default async function AdminBrandsPage() {
  await requireAuth();
  const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' }, include: { _count: { select: { products: true } } } });

  async function createBrand(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const name = String(formData.get('name') || '').trim().slice(0, 100);
      if (name.length < 2) return { error: 'Brand name is required.' };
      const slug = slugify(name);
      if (!slug) return { error: 'Brand name must contain letters or numbers.' };
      const logoUrl = String(formData.get('logoUrl') || '') || null;
      if (logoUrl) await validateMediaReferences([logoUrl], { kind: 'IMAGE', label: 'the brand logo' });
      await prisma.brand.create({ data: { name, slug, logoUrl } });
      revalidatePath('/admin/brands'); revalidatePath('/fr/marques'); revalidatePath('/en/marques'); revalidatePath('/ar/marques');
      return { success: true };
    } catch (error) {
      if (error instanceof MediaReferenceError) return { error: error.message };
      if (error instanceof Error && error.message.includes('Unique constraint')) return { error: 'A brand with this name already exists.' };
      console.error('Create brand failed:', error);
      return { error: 'Unable to create the brand.' };
    }
  }

  async function updateBrand(id: string, _state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const name = String(formData.get('name') || '').trim().slice(0, 100);
      if (name.length < 2) return { error: 'Brand name is required.' };
      const slug = slugify(name);
      if (!slug) return { error: 'Brand name must contain letters or numbers.' };
      const logoUrl = String(formData.get('logoUrl') || '') || null;
      const previous = await prisma.brand.findUniqueOrThrow({ where: { id } });
      if (logoUrl) {
        await validateMediaReferences([logoUrl], {
          kind: 'IMAGE',
          legacyUrls: previous.logoUrl ? [previous.logoUrl] : [],
          label: 'the brand logo',
        });
      }
      await prisma.brand.update({ where: { id }, data: { name, slug, logoUrl } });
      if (previous.logoUrl !== logoUrl) await deleteMediaIfOrphaned(previous.logoUrl);
      revalidatePath('/admin/brands'); revalidatePath('/fr/marques'); revalidatePath('/en/marques'); revalidatePath('/ar/marques');
      return { success: true };
    } catch (error) {
      if (error instanceof MediaReferenceError) return { error: error.message };
      if (error instanceof Error && error.message.includes('Unique constraint')) return { error: 'A brand with this name already exists.' };
      console.error('Update brand failed:', error);
      return { error: 'Unable to save the brand.' };
    }
  }

  async function deleteBrand(id: string) {
    'use server';
    await requireAuth();
    const brand = await prisma.brand.findUniqueOrThrow({ where: { id }, include: { _count: { select: { products: true } } } });
    if (brand._count.products > 0) throw new Error('Move products to another brand before deleting this brand.');
    await prisma.brand.delete({ where: { id } });
    await deleteMediaIfOrphaned(brand.logoUrl);
    revalidatePath('/admin/brands');
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-[#1E1E1E] pb-5"><h1 className="text-2xl font-semibold text-[#F2EDE4]">Brands</h1><p className="mt-1 text-xs text-[#5A5550]">Manage catalog brands and uploaded logos.</p></div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <AdminActionForm action={createBrand} className="admin-card sticky top-24 h-fit space-y-5 p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-[#F2EDE4]"><Sparkles className="h-4 w-4 text-[#C9A84C]" />Add brand</h2>
          <div><label className="mb-1.5 block text-xs text-[#9A9590]">Brand name</label><input required name="name" maxLength={100} className="admin-input w-full" /></div>
          <MediaUploadField name="logoUrl" purpose="brand" label="Logo file (optional)" accept="image/jpeg,image/png,image/webp" help="PNG with a transparent background is recommended." />
          <button className="admin-btn-primary w-full justify-center">Create brand</button>
        </AdminActionForm>

        <div className="space-y-3 lg:col-span-2">
          {brands.map((brand) => (
            <details key={brand.id} className="admin-card group p-4">
              <summary className="flex cursor-pointer list-none items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-lg border border-[#1E1E1E] bg-white p-1">{brand.logoUrl ? <img src={brand.logoUrl} alt={brand.name} className="h-full w-full object-contain" /> : <Sparkles className="h-4 w-4 text-zinc-300" />}</div>
                <div className="min-w-0 flex-1"><p className="font-semibold text-[#F2EDE4]">{brand.name}</p><p className="text-[10px] font-mono text-[#5A5550]">{brand.slug} · {brand._count.products} products</p></div>
                <Pencil className="h-4 w-4 text-zinc-600 group-open:text-[#C9A84C]" />
              </summary>
              <AdminActionForm action={updateBrand.bind(null, brand.id)} className="mt-5 space-y-4 border-t border-[#1E1E1E] pt-5">
                <input required name="name" defaultValue={brand.name} maxLength={100} className="admin-input w-full" />
                <MediaUploadField name="logoUrl" purpose="brand" label="Logo file" accept="image/jpeg,image/png,image/webp" initialUrls={brand.logoUrl ? [brand.logoUrl] : []} />
                <div className="flex items-center justify-between">
                  <button className="admin-btn-primary">Save changes</button>
                  {brand._count.products === 0 && <span />}
                </div>
              </AdminActionForm>
              {brand._count.products === 0 ? <form action={deleteBrand.bind(null, brand.id)} className="mt-3 flex justify-end"><ConfirmSubmitButton message="Permanently delete this brand?" /></form> : <p className="mt-3 text-right text-[10px] text-zinc-600">Cannot delete while products use this brand.</p>}
            </details>
          ))}
          {!brands.length && <p className="rounded-xl border border-dashed border-zinc-800 py-14 text-center text-xs font-mono uppercase tracking-widest text-zinc-600">No brands</p>}
        </div>
      </div>
    </div>
  );
}
