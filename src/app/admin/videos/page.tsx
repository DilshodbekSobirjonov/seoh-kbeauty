import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireAuth } from '@/lib/auth';
export default async function AdminVideos() {
  const products = await prisma.product.findMany({ select: { id: true, name: true } });
  const videos = await prisma.productVideo.findMany({
    include: { product: true },
    orderBy: { createdAt: 'desc' }
  });

  async function createVideo(formData: FormData) {
    'use server';
    await requireAuth();
    const productId = formData.get('productId') as string;
    const videoUrl = formData.get('videoUrl') as string;

    await prisma.productVideo.create({
      data: { productId, videoUrl }
    });
    revalidatePath('/admin/videos');
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div className="flex flex-col gap-1 border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold text-zinc-100 tracking-tight">Videos</h1>
        <p className="text-xs text-zinc-500">Manage promotional and product media</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Add Video Form */}
        <div className="lg:col-span-1">
          <div className="bg-zinc-950 p-6 border border-zinc-900 rounded-lg shadow-sm sticky top-8 space-y-6">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Add Product Video</h2>
              <p className="text-xs text-zinc-500 mt-1">Associate a UGC video with a product.</p>
            </div>
            <form action={createVideo} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Product</label>
                <div className="relative">
                  <select required name="productId" className="appearance-none w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 pr-10 text-sm text-zinc-100 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors cursor-pointer">
                    {products.map(p => <option key={p.id} value={p.id} className="bg-zinc-950">{p.name}</option>)}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-zinc-500">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-400">Video URL</label>
                <input required name="videoUrl" type="url" placeholder="https://..." className="w-full bg-zinc-900 border border-zinc-800 rounded-md px-3.5 py-2 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-700 focus:ring-1 focus:ring-zinc-700 transition-colors font-mono" />
              </div>
              <button type="submit" className="w-full bg-zinc-100 hover:bg-zinc-200 text-zinc-950 py-2.5 rounded-md text-xs font-medium transition-colors">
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
