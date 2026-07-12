import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export default async function AdminVideos() {
  const products = await prisma.product.findMany({ select: { id: true, name: true } });
  const videos = await prisma.productVideo.findMany({
    include: { product: true },
    orderBy: { createdAt: 'desc' }
  });

  async function createVideo(formData: FormData) {
    'use server';
    const productId = formData.get('productId') as string;
    const videoUrl = formData.get('videoUrl') as string;

    await prisma.productVideo.create({
      data: { productId, videoUrl }
    });
    revalidatePath('/admin/videos');
  }

  return (
    <div>
      <h1 className="text-3xl font-serif text-brand-black mb-8 border-b border-brand-black/10 pb-4">Manage Product Videos</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="bg-white p-6 border border-brand-black/5 shadow-sm">
            <h2 className="text-xl font-serif text-brand-black mb-4">Add Video to Product</h2>
            <form action={createVideo} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Product</label>
                <select required name="productId" className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold bg-white">
                  {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-widest text-brand-black mb-1">Video URL</label>
                <input required name="videoUrl" type="url" placeholder="https://..." className="w-full border border-brand-black/20 p-2 text-sm focus:outline-none focus:border-gold" />
              </div>
              <button type="submit" className="w-full bg-brand-black text-cream py-3 uppercase tracking-widest text-sm font-semibold hover:bg-gold transition-colors">
                Add Video
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white border border-brand-black/5 shadow-sm overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead>
                <tr className="border-b border-brand-black/10 bg-brand-black/5 text-xs uppercase tracking-widest text-brand-black/70">
                  <th className="p-4">Product</th>
                  <th className="p-4">Video URL</th>
                  <th className="p-4">Created Date</th>
                </tr>
              </thead>
              <tbody>
                {videos.map(v => (
                  <tr key={v.id} className="border-b border-brand-black/5 hover:bg-cream/30 text-sm">
                    <td className="p-4 font-medium text-brand-black">{v.product.name}</td>
                    <td className="p-4">
                      <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-brand-black/70 hover:text-gold transition-colors truncate block max-w-xs">{v.videoUrl}</a>
                    </td>
                    <td className="p-4 text-brand-black/50">{v.createdAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {videos.length === 0 && (
              <p className="p-8 text-center text-brand-black/50 italic">No product videos found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
