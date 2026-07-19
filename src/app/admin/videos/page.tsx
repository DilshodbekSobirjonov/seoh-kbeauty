import { revalidatePath } from 'next/cache';
import { Eye, EyeOff, Video } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { deleteMediaIfOrphaned, MediaReferenceError, validateMediaReferences } from '@/lib/media';
import MediaUploadField from '@/components/admin/MediaUploadField';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';
import PendingIconButton from '@/components/admin/PendingIconButton';

export default async function AdminVideos() {
  await requireAuth();
  const [products, videos] = await Promise.all([
    prisma.product.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: 'asc' } }),
    prisma.productVideo.findMany({ include: { product: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] }),
  ]);

  async function createVideo(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const productId = String(formData.get('productId') || '');
      const videoUrl = String(formData.get('videoUrl') || '');
      if (!productId) return { error: 'Select a product.' };
      await validateMediaReferences([videoUrl], { kind: 'VIDEO', label: 'the video file' });
      await prisma.product.findUniqueOrThrow({ where: { id: productId } });
      const order = (await prisma.productVideo.aggregate({ _max: { order: true } }))._max.order ?? -1;
      await prisma.productVideo.create({ data: { productId, videoUrl, order: order + 1, isActive: true } });
      revalidatePath('/admin/videos'); revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: 'Product video added successfully.' };
    } catch (error) {
      if (error instanceof MediaReferenceError) return { error: error.message };
      console.error('Create product video failed:', error);
      return { error: 'Unable to add the product video.' };
    }
  }

  async function toggleVideo(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const video = await prisma.productVideo.findUniqueOrThrow({ where: { id } });
      await prisma.productVideo.update({ where: { id }, data: { isActive: !video.isActive } });
      revalidatePath('/admin/videos'); revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: video.isActive ? 'Video hidden.' : 'Video published.' };
    } catch (error) {
      console.error('Toggle video failed:', error);
      return { error: 'Unable to update the video. Refresh and try again.' };
    }
  }

  async function deleteVideo(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const video = await prisma.productVideo.delete({ where: { id } });
      await deleteMediaIfOrphaned(video.videoUrl);
      revalidatePath('/admin/videos'); revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: 'Video deleted.' };
    } catch (error) {
      console.error('Delete video failed:', error);
      return { error: 'Unable to delete the video. Refresh and try again.' };
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Product videos</h1>
        <p className="mt-1 text-xs text-zinc-500">Upload durable video files and associate them with a product.</p>
      </div>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <AdminActionForm action={createVideo} resetOnSuccess successMessage="Product video added successfully." className="sticky top-24 h-fit space-y-5 rounded-xl border border-zinc-900 bg-zinc-950 p-6">
          <div>
            <label className="mb-1.5 block text-xs text-zinc-400">Product</label>
            <select required name="productId" className="admin-input w-full"><option value="">Select a product</option>{products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select>
          </div>
          <MediaUploadField name="videoUrl" purpose="video" label="Video file" accept="video/mp4,video/webm,video/quicktime" required help="MP4, WebM, or MOV up to 150 MB. Vertical 9:16 works best." />
          <AdminSubmitButton disabled={!products.length} idleLabel="Add video" pendingLabel="Adding…" className="admin-btn-primary w-full justify-center" />
        </AdminActionForm>

        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2">
          {videos.map((video) => (
            <article key={video.id} className="admin-card overflow-hidden">
              <video src={video.videoUrl} controls preload="metadata" className="aspect-[9/14] w-full bg-black object-contain" />
              <div className="space-y-3 p-4">
                <p className="line-clamp-2 text-sm font-semibold text-zinc-100">{video.product.name}</p>
                <div className="flex items-center justify-between">
                  <span className={video.isActive ? 'admin-badge admin-badge-delivered' : 'admin-badge admin-badge-cancelled'}>{video.isActive ? 'Visible' : 'Hidden'}</span>
                  <div className="flex gap-2">
                    <AdminActionForm action={toggleVideo.bind(null, video.id)}><PendingIconButton className="p-2 text-zinc-500 hover:text-[#C9A84C]" title={video.isActive ? 'Hide video' : 'Show video'}>{video.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</PendingIconButton></AdminActionForm>
                    <AdminActionForm action={deleteVideo.bind(null, video.id)}><ConfirmSubmitButton message="Delete this product video?" /></AdminActionForm>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {videos.length === 0 && <div className="sm:col-span-2 rounded-xl border border-dashed border-zinc-800 py-16 text-center"><Video className="mx-auto h-8 w-8 text-zinc-700" /><p className="mt-3 text-xs font-mono uppercase tracking-widest text-zinc-600">No videos uploaded</p></div>}
        </div>
      </div>
    </div>
  );
}
