import { Prisma } from '@prisma/client';
import { revalidatePath } from 'next/cache';
import { Eye, EyeOff, Smartphone, UploadCloud, Video } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { deleteMediaIfOrphaned, mediaIdFromUrl, MediaReferenceError, validateMediaReferences } from '@/lib/media';
import { createIdempotently, idempotencyKeySchema } from '@/lib/idempotency';
import { nextLeadingVideoOrder, optionalVideoProductId } from '@/lib/videos';
import MediaUploadField from '@/components/admin/MediaUploadField';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';
import PendingIconButton from '@/components/admin/PendingIconButton';
import AdminRefreshButton from '@/components/admin/AdminRefreshButton';

function refreshVideos() {
  revalidatePath('/admin/videos');
  revalidatePath('/[locale]', 'page');
}

export default async function AdminVideos() {
  await requireAuth();
  const [products, videos, uploadedVideoAssets] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    }),
    prisma.productVideo.findMany({
      include: { product: { select: { id: true, name: true, isActive: true } } },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    }),
    prisma.mediaAsset.findMany({
      where: { kind: 'VIDEO' },
      select: { id: true, originalName: true, size: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  const referencedVideoAssetIds = new Set(videos.map((video) => mediaIdFromUrl(video.videoUrl)).filter(Boolean));
  const pendingVideoAssets = uploadedVideoAssets.filter((asset) => !referencedVideoAssetIds.has(asset.id));

  async function createVideo(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    let submissionKey: string | undefined;
    try {
      await requireAuth();
      submissionKey = idempotencyKeySchema.parse(formData.get('submissionKey'));
      const existing = await prisma.productVideo.findUnique({ where: { submissionKey }, select: { id: true } });
      if (existing) return { success: true, message: 'Video posted to Beauty in Motion.' };

      const productId = optionalVideoProductId(formData.get('productId'));
      if (productId) {
        const product = await prisma.product.findFirst({ where: { id: productId, isActive: true }, select: { id: true } });
        if (!product) return { error: 'Choose a currently published product or leave the product field empty.' };
      }
      const videoUrl = String(formData.get('videoUrl') || '');
      await validateMediaReferences([videoUrl], { kind: 'VIDEO', label: 'the vertical video' });
      const firstOrder = (await prisma.productVideo.aggregate({ _min: { order: true } }))._min.order;
      const order = nextLeadingVideoOrder(firstOrder);

      await createIdempotently({
        findExisting: () => prisma.productVideo.findUnique({ where: { submissionKey }, select: { id: true } }),
        create: () => prisma.productVideo.create({
          data: { submissionKey, videoUrl, productId, order, isActive: true },
          select: { id: true },
        }),
        isUniqueConflict: (error) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002',
      });
      refreshVideos();
      return { success: true, message: 'Video posted to Beauty in Motion.' };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && submissionKey) {
        const existing = await prisma.productVideo.findUnique({ where: { submissionKey }, select: { id: true } });
        if (existing) return { success: true, message: 'Video posted to Beauty in Motion.' };
      }
      if (error instanceof MediaReferenceError) return { error: error.message };
      console.error('Create homepage video failed:', error);
      return { error: 'Unable to post the video. Please try again.' };
    }
  }

  async function updateVideoProduct(id: string, _state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const productId = optionalVideoProductId(formData.get('productId'));
      if (productId) {
        const product = await prisma.product.findFirst({ where: { id: productId, isActive: true }, select: { id: true } });
        if (!product) return { error: 'That product is no longer published. Choose another product.' };
      }
      await prisma.productVideo.update({ where: { id }, data: { productId } });
      refreshVideos();
      return { success: true, message: productId ? 'Linked product updated.' : 'Product link removed.' };
    } catch (error) {
      console.error('Update homepage video product failed:', error);
      return { error: 'Unable to update the linked product. Refresh and try again.' };
    }
  }

  async function publishUploadedVideo(mediaId: string, _state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const asset = await prisma.mediaAsset.findFirst({ where: { id: mediaId, kind: 'VIDEO' }, select: { id: true } });
      if (!asset) return { error: 'That uploaded video is no longer available. Refresh the list.' };

      const videoUrl = `/api/media/${asset.id}`;
      const existing = await prisma.productVideo.findFirst({ where: { videoUrl }, select: { id: true } });
      if (existing) {
        refreshVideos();
        return { success: true, message: 'This uploaded video is already posted.' };
      }

      const productId = optionalVideoProductId(formData.get('productId'));
      if (productId) {
        const product = await prisma.product.findFirst({ where: { id: productId, isActive: true }, select: { id: true } });
        if (!product) return { error: 'Choose a currently published product or leave the product field empty.' };
      }
      const firstOrder = (await prisma.productVideo.aggregate({ _min: { order: true } }))._min.order;
      await prisma.productVideo.create({
        data: { videoUrl, productId, order: nextLeadingVideoOrder(firstOrder), isActive: true },
      });
      refreshVideos();
      return { success: true, message: 'Recovered upload posted to Beauty in Motion.' };
    } catch (error) {
      console.error('Publish recovered homepage video failed:', error);
      return { error: 'Unable to post the recovered upload. Refresh and try again.' };
    }
  }

  async function discardUploadedVideo(mediaId: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      await deleteMediaIfOrphaned(`/api/media/${mediaId}`);
      refreshVideos();
      return { success: true, message: 'Unpublished upload deleted.' };
    } catch (error) {
      console.error('Discard unpublished homepage video failed:', error);
      return { error: 'Unable to delete the unpublished upload. Refresh and try again.' };
    }
  }

  async function toggleVideo(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const video = await prisma.productVideo.findUniqueOrThrow({ where: { id } });
      const result = await prisma.productVideo.updateMany({
        where: { id, isActive: video.isActive },
        data: { isActive: !video.isActive },
      });
      if (result.count === 0) {
        return { error: 'This video changed in another session. Refresh and try again.' };
      }
      refreshVideos();
      return { success: true, message: video.isActive ? 'Video hidden from the homepage.' : 'Video published on the homepage.' };
    } catch (error) {
      console.error('Toggle homepage video failed:', error);
      return { error: 'Unable to update the video. Refresh and try again.' };
    }
  }

  async function deleteVideo(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const video = await prisma.productVideo.delete({ where: { id } });
      refreshVideos();
      try {
        await deleteMediaIfOrphaned(video.videoUrl);
      } catch (cleanupError) {
        console.error('Homepage video media cleanup failed after deletion:', cleanupError);
      }
      return { success: true, message: 'Video deleted.' };
    } catch (error) {
      console.error('Delete homepage video failed:', error);
      return { error: 'Unable to delete the video. Refresh and try again.' };
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-900 pb-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Beauty in Motion videos</h1>
          <p className="mt-1 text-xs text-zinc-500">Manage the standalone vertical videos shown above Category Spotlights on the homepage.</p>
          <p className="mt-2 text-[10px] text-zinc-600">Uploaded on another device? Refresh this list. Open store tabs also need a refresh to show cross-device changes.</p>
        </div>
        <AdminRefreshButton />
      </div>

      {pendingVideoAssets.length > 0 && (
        <section className="space-y-4 rounded-xl border border-amber-800/40 bg-amber-950/10 p-5">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-200"><UploadCloud className="h-4 w-4" />Uploaded but not posted</div>
            <p className="mt-1 text-xs leading-relaxed text-amber-100/60">These files reached storage, but the final Post video step did not finish. Post or delete them here.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pendingVideoAssets.map((asset) => (
              <article key={asset.id} className="overflow-hidden rounded-xl border border-amber-900/40 bg-black/35">
                <video src={`/api/media/${asset.id}`} controls playsInline preload="metadata" className="aspect-[9/16] w-full bg-black object-contain" />
                <div className="space-y-3 p-4">
                  <div>
                    <p className="truncate text-xs font-semibold text-zinc-200">{asset.originalName}</p>
                    <p className="mt-1 text-[10px] text-zinc-600">{(asset.size / 1024 / 1024).toFixed(1)} MB · uploaded {asset.createdAt.toLocaleString()}</p>
                  </div>
                  <AdminActionForm action={publishUploadedVideo.bind(null, asset.id)} successMessage="Recovered upload posted." className="space-y-2">
                    <select name="productId" className="admin-input w-full">
                      <option value="">No product — video only</option>
                      {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                    </select>
                    <AdminSubmitButton idleLabel="Post recovered video" pendingLabel="Posting…" className="admin-btn-primary w-full justify-center" />
                  </AdminActionForm>
                  <AdminActionForm action={discardUploadedVideo.bind(null, asset.id)}>
                    <ConfirmSubmitButton message="Delete this unpublished uploaded file?" label="Delete upload" showLabel className="admin-btn-ghost w-full justify-center text-red-400" />
                  </AdminActionForm>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <AdminActionForm
          action={createVideo}
          submissionKeyName="submissionKey"
          resetOnSuccess
          successMessage="Video posted to Beauty in Motion."
          className="sticky top-24 h-fit space-y-5 rounded-xl border border-zinc-900 bg-zinc-950 p-6"
        >
          <div className="rounded-lg border border-[rgba(201,168,76,0.18)] bg-[rgba(201,168,76,0.06)] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#E8C96A]"><Smartphone className="h-4 w-4" />Post a homepage video</div>
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-500">Upload a vertical beauty routine, then optionally attach one published product for customers to shop below the video.</p>
          </div>
          <div>
            <label className="mb-1.5 block text-xs text-zinc-400">Linked product <span className="text-zinc-600">(optional)</span></label>
            <select name="productId" className="admin-input w-full">
              <option value="">No product — video only</option>
              {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
            </select>
            <p className="mt-2 text-[10px] leading-relaxed text-zinc-600">Only published products are listed. Their name, image, and current price update automatically.</p>
          </div>
          <MediaUploadField
            name="videoUrl"
            purpose="video"
            label="Vertical video"
            accept="video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.mov,.m4v,.webm"
            required
            help="MP4, WebM, or MOV up to 150 MB. Use portrait 9:16 TikTok format for the best result."
            completionMessage="Upload stored. Now tap Post video below to publish it. Do not close this page before that succeeds."
          />
          <AdminSubmitButton idleLabel="Post video" pendingLabel="Posting…" className="admin-btn-primary w-full justify-center" />
        </AdminActionForm>

        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2">
          {videos.map((video) => (
            <article key={video.id} className="admin-card overflow-hidden">
              <video src={video.videoUrl} controls playsInline preload="metadata" className="aspect-[9/16] w-full bg-black object-contain" />
              <div className="space-y-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-zinc-100">Homepage vertical video</p>
                  <p className="mt-1 text-[10px] text-zinc-600">
                    {video.product?.isActive
                      ? `Linked to ${video.product.name}`
                      : video.product
                        ? `Linked product is hidden: ${video.product.name}`
                        : 'Video only · no linked product'}
                  </p>
                </div>
                <AdminActionForm action={updateVideoProduct.bind(null, video.id)} successMessage="Linked product updated." className="space-y-2 rounded-lg border border-zinc-900 bg-black/25 p-3">
                  <label className="block text-[10px] font-mono uppercase tracking-widest text-zinc-600">Product shown under video</label>
                  <div className="flex gap-2">
                    <select name="productId" defaultValue={video.product?.isActive ? video.productId || '' : ''} className="admin-input min-w-0 flex-1">
                      <option value="">No product</option>
                      {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                    </select>
                    <AdminSubmitButton idleLabel="Save" pendingLabel="Saving…" className="admin-btn-ghost justify-center" />
                  </div>
                </AdminActionForm>
                <div className="flex items-center justify-between gap-3">
                  <span className={video.isActive ? 'admin-badge admin-badge-delivered' : 'admin-badge admin-badge-cancelled'}>{video.isActive ? 'Visible' : 'Hidden'}</span>
                  <div className="flex gap-2">
                    <AdminActionForm action={toggleVideo.bind(null, video.id)}>
                      <PendingIconButton className="p-2 text-zinc-500 hover:text-[#C9A84C]" title={video.isActive ? 'Hide video' : 'Show video'}>
                        {video.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </PendingIconButton>
                    </AdminActionForm>
                    <AdminActionForm action={deleteVideo.bind(null, video.id)}><ConfirmSubmitButton message="Delete this homepage video?" /></AdminActionForm>
                  </div>
                </div>
              </div>
            </article>
          ))}
          {videos.length === 0 && (
            <div className="sm:col-span-2 rounded-xl border border-dashed border-zinc-800 py-16 text-center">
              <Video className="mx-auto h-8 w-8 text-zinc-700" />
              <p className="mt-3 text-xs font-mono uppercase tracking-widest text-zinc-600">No homepage videos posted</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
