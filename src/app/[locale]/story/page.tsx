import { Heart } from 'lucide-react';
import { getTranslations } from 'next-intl/server';

export default async function StoryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Index' });

  return (
    <div className="min-h-[85vh] bg-white">
      <section className="relative h-[50vh] min-h-[360px] overflow-hidden">
        <img
          src="/images/seoul-casablanca-hero.jpg"
          alt={t('seoulMorocco')}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/85 via-black/35 to-transparent">
          <div className="container-seoh pb-12">
            <h1 className="font-serif text-4xl font-bold text-white sm:text-5xl">{t('storyTitle')}</h1>
            <p className="mt-3 max-w-2xl text-white/75">{t('storySubtitle')}</p>
          </div>
        </div>
      </section>

      <section className="container-seoh mx-auto max-w-4xl py-16 sm:py-24">
        <div className="space-y-14">
          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
            <div className="space-y-5">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#C9A84C]">{t('storyBeginning')}</span>
              <h2 className="font-serif text-2xl font-bold leading-tight text-[#080808] sm:text-3xl">{t('storyBridgeTitle')}</h2>
              <p className="leading-relaxed text-[#5A5550]">{t('storyText1')}</p>
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl">
              <img src="/images/media__1784282689303.jpg" alt={t('storyBridgeTitle')} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>
          </div>

          <hr className="border-[#F0EAE1]" />

          <div className="grid grid-cols-1 items-center gap-12 md:grid-cols-2">
            <div className="order-2 aspect-[4/3] overflow-hidden rounded-2xl md:order-1">
              <img src="/images/giftbox-hero.jpg" alt={t('storyMissionTitle')} className="h-full w-full object-cover transition-transform duration-700 hover:scale-105" />
            </div>
            <div className="order-1 space-y-5 md:order-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#C9A84C]">{t('storyMission')}</span>
              <h2 className="font-serif text-2xl font-bold leading-tight text-[#080808] sm:text-3xl">{t('storyMissionTitle')}</h2>
              <p className="leading-relaxed text-[#5A5550]">{t('storyText2')}</p>
            </div>
          </div>

          <hr className="border-[#F0EAE1]" />

          <div className="space-y-6 text-center">
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-[#C9A84C]">{t('storyFounders')}</span>
            <h2 className="font-serif text-2xl font-bold text-[#080808] sm:text-3xl">{t('storyBehind')}</h2>
            <div className="mx-auto mt-8 grid max-w-xl grid-cols-1 gap-8 sm:grid-cols-2">
              {[
                { name: 'Bououmi Hajar', role: t('coFounderFemale') },
                { name: 'Rifad Oussama', role: t('coFounderMale') },
              ].map(({ name, role }) => (
                <div key={name} className="space-y-3 rounded-2xl border border-[#F0EAE1] p-6 text-center transition hover:-translate-y-1 hover:border-[#C9A84C]/50 hover:shadow-lg">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FAF7F2]">
                    <Heart className="h-6 w-6 text-[#C9A84C]" />
                  </div>
                  <h3 className="font-serif font-bold text-[#080808]">{name}</h3>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#C9A84C]">{role}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
