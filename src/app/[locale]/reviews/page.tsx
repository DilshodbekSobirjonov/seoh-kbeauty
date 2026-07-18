import { Star } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';

export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });
  const reviews = await prisma.testimonial.findMany({ where: { isActive: true }, orderBy: [{ order: 'asc' }, { createdAt: 'desc' }] });

  return (
    <div className="min-h-[75vh] bg-[#080808]">
      <section className="border-b border-[#1E1E1E] bg-[#0E0E0E] py-16 text-center sm:py-20">
        <div className="container-seoh">
          <span className="section-label">{t('reviewsEyebrow')}</span>
          <h1 className="mt-3 font-serif text-3xl font-bold text-[#F2EDE4] sm:text-5xl">{t('reviewsTitle')}</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#9A9590]">{t('reviewsIntro')}</p>
        </div>
      </section>
      <section className="container-seoh py-12 sm:py-20">
        {reviews.length ? (
          <div className="columns-1 gap-5 sm:columns-2 lg:columns-3">
            {reviews.map((review) => (
              <article key={review.id} className="review-card mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-[#1E1E1E] bg-[#111] p-3">
                <img src={review.photoOrVideoUrl} alt={review.quote || t('reviewAlt', { name: review.name })} className="h-auto w-full rounded-xl bg-black object-contain" />
                <div className="p-3 pb-2 text-center">
                  <div className="mb-2 flex justify-center gap-1 text-[#E8C96A]">{Array.from({ length: review.rating }, (_, index) => <Star key={index} className="h-3.5 w-3.5 fill-current" />)}</div>
                  <p className="text-sm font-semibold text-[#C9A84C]">{review.name}</p>
                  {review.quote && <p className="mt-2 text-xs italic leading-relaxed text-[#9A9590]">{review.quote}</p>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#2A2A2A] py-20 text-center"><p className="font-serif text-xl text-[#9A9590]">{t('reviewsEmpty')}</p></div>
        )}
      </section>
    </div>
  );
}
