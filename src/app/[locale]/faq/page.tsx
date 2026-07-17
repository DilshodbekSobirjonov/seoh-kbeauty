import { prisma } from '@/lib/prisma';
import { getTranslations } from 'next-intl/server';
import FAQClient from './FAQClient';

export default async function FAQPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });

  const faqs = await prisma.fAQ.findMany({ 
    where: { isActive: true }, 
    orderBy: { order: 'asc' } 
  });

  return (
    <div className="container-seoh py-16 sm:py-24 min-h-[70vh]">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-12">
          <span className="section-label">INFOS UTILES</span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#F2EDE4] mt-2">{t('faqTitle') || 'Foire Aux Questions'}</h1>
          <p className="text-base text-[#5A5550] mt-4 max-w-xl mx-auto">{t('faqSub') || 'Trouvez les réponses à vos questions les plus fréquentes.'}</p>
          <div className="gold-divider mx-auto mt-6" />
        </div>
        
        {faqs.length === 0 ? (
          <p className="text-center text-[#5A5550] italic">Aucune question fréquente pour le moment.</p>
        ) : (
          <FAQClient faqs={faqs} locale={locale} />
        )}
      </div>
    </div>
  );
}
