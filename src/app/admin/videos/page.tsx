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
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-2 border-b border-neutral-900 pb-6">
        <h1 className="text-3xl font-serif text-white tracking-widest">Manage Product Videos</h1>
        <p className="text-xs font-mono text-neutral-500 uppercase tracking-widest">UGC & Promotional Content</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Video Form */}
        <div className="lg:col-span-1">
          <div className="bg-[#0a0a0a] p-8 border border-neutral-800 rounded-2xl shadow-xl sticky top-8">
            <h2 className="text-sm font-mono uppercase tracking-widest text-[#cca43b] border-b border-neutral-900 pb-4 mb-6">Add Video to Product</h2>
            <form action={createVideo} className="space-y-6">
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Product</label>
                <div className="relative">
                  <select required name="productId" className="appearance-none w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 pr-10 text-sm text-white focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all cursor-pointer">
                    {products.map(p => <option key={p.id} value={p.id} className="bg-neutral-900">{p.name}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-neutral-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <label className="block text-[10px] uppercase tracking-widest text-neutral-400 font-bold font-mono">Video URL</label>
                <input required name="videoUrl" type="url" placeholder="https://..." className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-3.5 text-sm text-white placeholder-neutral-700 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all font-mono" />
              </div>
              <button type="submit" className="w-full bg-white text-black py-4 rounded-xl uppercase tracking-widest text-[10px] font-mono font-bold hover:bg-neutral-200 active:scale-95 transition-all mt-4">
                Add Video
              </button>
            </form>
          </div>
        </div>

        {/* Videos List */}
        <div className="lg:col-span-2">
          <div className="bg-[#0a0a0a] border border-neutral-800 rounded-2xl shadow-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-max">
              <thead>
                <tr className="border-b border-neutral-900 bg-neutral-950 text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                  <th className="p-5 font-semibold">Product</th>
                  <th className="p-5 font-semibold">Video URL</th>
                  <th className="p-5 font-semibold">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-900">
                {videos.map(v => (
                  <tr key={v.id} className="hover:bg-neutral-900/50 transition-colors text-sm group">
                    <td className="p-5 font-medium text-neutral-200">{v.product.name}</td>
                    <td className="p-5">
                      <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-neutral-500 font-mono text-xs hover:text-[#cca43b] transition-colors truncate block max-w-xs">{v.videoUrl}</a>
                    </td>
                    <td className="p-5 text-neutral-500 text-xs">{v.createdAt.toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {videos.length === 0 && (
              <p className="p-10 text-center text-neutral-600 font-mono text-xs uppercase tracking-widest">No product videos found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
