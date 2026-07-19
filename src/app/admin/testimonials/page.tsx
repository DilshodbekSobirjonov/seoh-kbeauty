import { revalidatePath } from 'next/cache';
import { Prisma } from '@prisma/client';
import { Eye, EyeOff, MessageSquare, Pencil, Star } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { requireAuth } from '@/lib/auth';
import { deleteMediaIfOrphaned, MediaReferenceError, validateMediaReferences } from '@/lib/media';
import MediaUploadField from '@/components/admin/MediaUploadField';
import ConfirmSubmitButton from '@/components/admin/ConfirmSubmitButton';
import AdminActionForm, { type AdminActionState } from '@/components/admin/AdminActionForm';
import AdminSubmitButton from '@/components/admin/AdminSubmitButton';
import PendingIconButton from '@/components/admin/PendingIconButton';
import { createIdempotently, idempotencyKeySchema } from '@/lib/idempotency';
import { nextLeadingReviewOrder, parseReviewRating } from '@/lib/reviews';

export default async function AdminTestimonials() {
  await requireAuth();
  const testimonials = await prisma.testimonial.findMany({ orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });

  async function createReview(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    let submissionKey: string | undefined;
    try {
      await requireAuth();
      submissionKey = idempotencyKeySchema.parse(formData.get('submissionKey'));
      const existing = await prisma.testimonial.findUnique({ where: { submissionKey }, select: { id: true } });
      if (existing) return { success: true, message: 'Review published successfully.' };
      const screenshotUrl = String(formData.get('screenshotUrl') || '');
      await validateMediaReferences([screenshotUrl], { kind: 'IMAGE', label: 'the review screenshot' });
      const rating = parseReviewRating(formData.get('rating'));
      if (rating === null) {
        return { error: 'Choose a rating between 1 and 5.' };
      }
      const firstOrder = (await prisma.testimonial.aggregate({ _min: { order: true } }))._min.order;
      const order = nextLeadingReviewOrder(firstOrder);
      await createIdempotently({
        findExisting: () => prisma.testimonial.findUnique({ where: { submissionKey }, select: { id: true } }),
        create: () => prisma.testimonial.create({
          data: {
            submissionKey,
            name: String(formData.get('name') || 'Verified client').trim().slice(0, 80) || 'Verified client',
            quote: String(formData.get('quote') || '').trim().slice(0, 1000),
            photoOrVideoUrl: screenshotUrl,
            rating,
            order,
            isActive: true,
          },
          select: { id: true },
        }),
        isUniqueConflict: (error) => error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002',
      });
      revalidatePath('/admin/testimonials');
      revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: 'Review published successfully.' };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002' && submissionKey) {
        const existing = await prisma.testimonial.findUnique({ where: { submissionKey }, select: { id: true } });
        if (existing) return { success: true, message: 'Review published successfully.' };
      }
      if (error instanceof MediaReferenceError) return { error: error.message };
      console.error('Create review failed:', error);
      return { error: 'Unable to publish the review. Please try again.' };
    }
  }

  async function updateReview(id: string, _state: AdminActionState, formData: FormData): Promise<AdminActionState> {
    'use server';
    try {
      await requireAuth();
      const current = await prisma.testimonial.findUniqueOrThrow({ where: { id } });
      const screenshotUrl = String(formData.get('screenshotUrl') || '');
      await validateMediaReferences([screenshotUrl], {
        kind: 'IMAGE',
        legacyUrls: [current.photoOrVideoUrl],
        label: 'the review screenshot',
      });
      const rating = parseReviewRating(formData.get('rating'));
      if (rating === null) {
        return { error: 'Choose a rating between 1 and 5.' };
      }

      await prisma.testimonial.update({
        where: { id },
        data: {
          name: String(formData.get('name') || 'Verified client').trim().slice(0, 80) || 'Verified client',
          quote: String(formData.get('quote') || '').trim().slice(0, 1000),
          photoOrVideoUrl: screenshotUrl,
          rating,
        },
      });

      if (current.photoOrVideoUrl !== screenshotUrl) {
        try {
          await deleteMediaIfOrphaned(current.photoOrVideoUrl);
        } catch (cleanupError) {
          console.error('Old review media cleanup failed after the review was saved:', cleanupError);
        }
      }
      revalidatePath('/admin/testimonials');
      revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: 'Review changes saved.' };
    } catch (error) {
      if (error instanceof MediaReferenceError) return { error: error.message };
      console.error('Update review failed:', error);
      return { error: 'Unable to save the review. Please try again.' };
    }
  }

  async function toggleReview(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const review = await prisma.testimonial.findUniqueOrThrow({ where: { id } });
      const result = await prisma.testimonial.updateMany({
        where: { id, isActive: review.isActive },
        data: { isActive: !review.isActive },
      });
      if (result.count === 0) {
        return { error: 'This review changed in another session. Refresh and try again.' };
      }
      revalidatePath('/admin/testimonials');
      revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      return { success: true, message: review.isActive ? 'Review hidden.' : 'Review published.' };
    } catch (error) {
      console.error('Toggle review failed:', error);
      return { error: 'Unable to update the review. Refresh and try again.' };
    }
  }

  async function deleteReview(id: string, _state: AdminActionState, _formData: FormData): Promise<AdminActionState> {
    'use server';
    void _state; void _formData;
    try {
      await requireAuth();
      const review = await prisma.testimonial.delete({ where: { id } });
      revalidatePath('/admin/testimonials');
      revalidatePath('/fr'); revalidatePath('/en'); revalidatePath('/ar');
      try {
        await deleteMediaIfOrphaned(review.photoOrVideoUrl);
      } catch (cleanupError) {
        console.error('Review media cleanup failed after the review was deleted:', cleanupError);
      }
      return { success: true, message: 'Review deleted.' };
    } catch (error) {
      console.error('Delete review failed:', error);
      return { error: 'Unable to delete the review. Refresh and try again.' };
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="border-b border-neutral-900 pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">Client reviews</h1>
        <p className="mt-1 text-xs text-zinc-500">Upload real chat screenshots. No stock customer portraits are shown.</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <AdminActionForm action={createReview} submissionKeyName="submissionKey" resetOnSuccess successMessage="Review published successfully." className="sticky top-24 space-y-5 rounded-xl border border-zinc-900 bg-zinc-950 p-6">
            <div>
              <h2 className="text-sm font-semibold text-zinc-100">Add review screenshot</h2>
              <p className="mt-1 text-xs text-zinc-500">Crop or redact personal details before uploading when needed.</p>
            </div>
            <MediaUploadField name="screenshotUrl" purpose="review" label="Chat screenshot" accept="image/jpeg,image/png,image/webp" required help="JPG, PNG, or WebP up to 12 MB." />
            <div>
              <label className="mb-1.5 block text-xs text-zinc-400">Customer label</label>
              <input name="name" maxLength={80} placeholder="e.g. Verified client" className="admin-input w-full" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-400">Optional excerpt</label>
              <textarea name="quote" maxLength={1000} placeholder="Short accessible summary of the screenshot" className="admin-input h-24 w-full resize-none" />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-zinc-400">Rating</label>
              <select name="rating" defaultValue="5" className="admin-input w-full">
                {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? '' : 's'}</option>)}
              </select>
            </div>
            <AdminSubmitButton idleLabel="Publish review" pendingLabel="Publishing…" className="admin-btn-primary w-full justify-center" />
          </AdminActionForm>
        </div>

        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2">
          {testimonials.map((review) => (
            <article key={review.id} className="admin-card overflow-hidden">
              <div className="aspect-[4/5] bg-black">
                <img src={review.photoOrVideoUrl} alt={review.quote || `Review screenshot from ${review.name}`} className="h-full w-full object-contain" />
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="truncate text-sm font-semibold text-zinc-100">{review.name}</p>
                  <span className={review.isActive ? 'admin-badge admin-badge-delivered' : 'admin-badge admin-badge-cancelled'}>{review.isActive ? 'Visible' : 'Hidden'}</span>
                </div>
                <div className="flex gap-0.5 text-[#C9A84C]">{Array.from({ length: review.rating }, (_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}</div>
                {review.quote && <p className="line-clamp-3 text-xs leading-relaxed text-zinc-500">{review.quote}</p>}

                <details className="rounded-lg border border-zinc-900 bg-black/30 p-3">
                  <summary className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-zinc-300">
                    <Pencil className="h-3.5 w-3.5 text-[#C9A84C]" />
                    Edit card and replace picture
                  </summary>
                  <AdminActionForm action={updateReview.bind(null, review.id)} successMessage="Review changes saved." className="mt-4 space-y-4 border-t border-zinc-900 pt-4">
                    <MediaUploadField
                      name="screenshotUrl"
                      purpose="review"
                      label="Review picture"
                      accept="image/jpeg,image/png,image/webp"
                      initialUrls={[review.photoOrVideoUrl]}
                      required
                      help="Upload a new image to replace the current card picture."
                    />
                    <div>
                      <label className="mb-1.5 block text-xs text-zinc-400">Customer label</label>
                      <input name="name" defaultValue={review.name} maxLength={80} className="admin-input w-full" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs text-zinc-400">Accessible description</label>
                      <textarea name="quote" defaultValue={review.quote} maxLength={1000} className="admin-input h-20 w-full resize-none" />
                    </div>
                    <div>
                      <label className="mb-1.5 block text-xs text-zinc-400">Rating</label>
                      <select name="rating" defaultValue={review.rating} className="admin-input w-full">
                        {[5, 4, 3, 2, 1].map((rating) => <option key={rating} value={rating}>{rating} star{rating === 1 ? '' : 's'}</option>)}
                      </select>
                    </div>
                    <AdminSubmitButton idleLabel="Save changes" pendingLabel="Saving…" className="admin-btn-primary w-full justify-center" />
                  </AdminActionForm>
                </details>

                <div className="flex justify-end gap-2 border-t border-zinc-900 pt-3">
                  <AdminActionForm action={toggleReview.bind(null, review.id)}>
                    <PendingIconButton className="p-2 text-zinc-500 hover:text-[#C9A84C]" title={review.isActive ? 'Hide review' : 'Show review'}>
                      {review.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </PendingIconButton>
                  </AdminActionForm>
                  <AdminActionForm action={deleteReview.bind(null, review.id)}><ConfirmSubmitButton message="Delete this review and its screenshot?" /></AdminActionForm>
                </div>
              </div>
            </article>
          ))}
          {testimonials.length === 0 && (
            <div className="sm:col-span-2 rounded-xl border border-dashed border-zinc-800 py-16 text-center">
              <MessageSquare className="mx-auto h-8 w-8 text-zinc-700" />
              <p className="mt-3 text-xs font-mono uppercase tracking-widest text-zinc-600">No real reviews uploaded yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
