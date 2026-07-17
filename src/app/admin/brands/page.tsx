import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
import { Sparkles, Trash2 } from 'lucide-react';

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { products: true } } }
  });

  async function createBrand(formData: FormData) {
    'use server';
    await requireAuth();
    const name = formData.get('name') as string;
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const logoUrl = formData.get('logoUrl') as string;

    await prisma.brand.create({
      data: { name, slug, logoUrl: logoUrl || null }
    });
    revalidatePath('/admin/brands');
  }

  async function deleteBrand(id: string) {
    'use server';
    await requireAuth();
    await prisma.brand.delete({ where: { id } });
    revalidatePath('/admin/brands');
  }

  return (
    <div className="p-6 lg:p-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-serif font-bold text-[#F2EDE4]">Marques</h1>
          <p className="text-sm font-mono text-[#9A9590] mt-1 tracking-wider uppercase">Gestion des marques partenaires</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Brand Form */}
        <div className="lg:col-span-1">
          <div className="admin-card p-6 sticky top-8">
            <div className="mb-6">
              <h2 className="text-sm font-serif font-bold text-[#F2EDE4] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#C9A84C]" />
                Ajouter une marque
              </h2>
            </div>
            <form action={createBrand} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Nom de la marque</label>
                <input required name="name" type="text" placeholder="Ex: Anua" className="admin-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Logo URL (Optionnel)</label>
                <input name="logoUrl" type="url" placeholder="https://..." className="admin-input" />
              </div>
              <button type="submit" className="admin-btn-primary w-full justify-center mt-2">
                Créer la marque
              </button>
            </form>
          </div>
        </div>

        {/* Brands List */}
        <div className="lg:col-span-2">
          <div className="admin-card overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1E1E1E] bg-[rgba(255,255,255,0.02)]">
                  <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Marque</th>
                  <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em]">Produits</th>
                  <th className="px-6 py-4 text-[10px] font-mono font-bold text-[#5A5550] uppercase tracking-[0.1em] text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E1E1E]">
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-[#5A5550] font-mono text-xs uppercase tracking-wider">
                      Aucune marque
                    </td>
                  </tr>
                ) : brands.map((brand) => (
                  <tr key={brand.id} className="admin-table-row">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white overflow-hidden flex items-center justify-center p-1 border border-[#1E1E1E]">
                          {brand.logoUrl ? (
                            <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-contain mix-blend-multiply" />
                          ) : (
                            <Sparkles className="w-4 h-4 text-gray-300" />
                          )}
                        </div>
                        <span className="font-bold text-[#F2EDE4] text-sm">{brand.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="admin-badge admin-badge-pending">
                        {brand._count.products} Produits
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <form action={deleteBrand.bind(null, brand.id)}>
                        <button type="submit" className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg transition-colors" title="Supprimer" onClick={(e) => {
                          if (!confirm('Voulez-vous vraiment supprimer cette marque ?')) e.preventDefault();
                        }}>
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </form>
                    </td>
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
