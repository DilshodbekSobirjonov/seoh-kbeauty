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
              <article key={review.id} className="group mb-5 break-inside-avoid overflow-hidden rounded-2xl border border-[#242424] bg-black p-2 shadow-[0_18px_50px_rgba(0,0,0,0.28)] transition duration-300 hover:-translate-y-1 hover:border-[rgba(201,168,76,0.45)]">
                <img src={review.photoOrVideoUrl} alt={review.quote || t('reviewAlt', { name: review.name })} className="h-auto w-full rounded-xl bg-black object-contain transition-transform duration-500 group-hover:scale-[1.01]" />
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
