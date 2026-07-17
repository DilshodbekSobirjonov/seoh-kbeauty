import { prisma } from '@/lib/prisma';
import ReviewCard from '@/components/ReviewCard';
import { getTranslations } from 'next-intl/server';

export default async function ReviewsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });

  const testimonials = await prisma.testimonial.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' }
  });

  return (
    <div className="bg-white min-h-[80vh] py-16 sm:py-24">
      <div className="container-seoh">
        <div className="text-center mb-12 sm:mb-16">
          <div className="flex items-center justify-center gap-1.5 mb-3">
            {[1, 2, 3, 4, 5].map(s => (
              <svg key={s} viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5 text-[#E3356F]">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
              </svg>
            ))}
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#080808] tracking-tight">Nos Avis Clients</h1>
          <p className="text-sm font-bold text-[#080808] mt-4">Noté 4.9 sur 5 étoiles • +1,000 Avis</p>
        </div>

        {testimonials.length === 0 ? (
          <p className="text-center text-gray-500 italic">Aucun avis pour le moment.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 max-w-6xl mx-auto">
            {testimonials.map((test) => (
              <ReviewCard key={test.id} testimonial={test} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
