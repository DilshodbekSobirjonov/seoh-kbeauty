'use client';

import { useState, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import ProductCard from '@/components/ProductCard';
import SkinConcernFilter from '@/components/SkinConcernFilter';
import {
  ArrowRight, Heart, VolumeX, Star, Play,
  ChevronLeft, ChevronRight, Package, Truck, CreditCard, Headphones, ChevronDown
} from 'lucide-react';

interface Product { id: string; name: string; price: number; images: string[]; skinConcern?: string | null; category: { slug: string }; slug: string; stock: number; }
interface Testimonial { id: string; name: string; quote: string; photoUrl?: string }
interface ProductVideo { id: string; videoUrl: string; product?: Product }
interface FAQ { id: string; questionFr: string; answerFr: string; questionAr: string; answerAr: string; order: number; isActive: boolean; }

export default function HomePageClient({ products, testimonials, productVideos, faqs }: { products: Product[], testimonials: Testimonial[], productVideos: ProductVideo[], faqs: FAQ[] }) {
  const t = useTranslations('Index');
  const locale = useLocale();
  const router = useRouter();

  const titleParts = t('heroTitle').split(':');
  const mainTitle = titleParts[0] || '';
  const italicTitle = titleParts[1] ? titleParts[1].trim() : '';

  const [selectedConcern, setSelectedConcern] = useState('all');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const ugcScrollRef = useRef<HTMLDivElement>(null);

  const concernProducts = products
    .filter(p => selectedConcern === 'all' || p.skinConcern === selectedConcern)
    .slice(0, 4);

  const bestSellers = products
    .filter(p => p.category?.slug === 'skincare' || p.category?.slug === 'cosmetics')
    .slice(0, 4);

  const handleUgcScroll = (dir: 'left' | 'right') => {
    if (ugcScrollRef.current)
      ugcScrollRef.current.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
  };

  const getTrustItems = () => [
    { icon: Package,    label: locale === 'ar' ? 'منتجات أصيلة' : locale === 'en' ? 'Authentic Products' : 'Produits authentiques', sub: locale === 'ar' ? 'من كوريا' : locale === 'en' ? 'from Korea' : 'de Coree' },
    { icon: Truck,      label: locale === 'ar' ? 'توصيل' : locale === 'en' ? 'Delivery' : 'Livraison', sub: locale === 'ar' ? 'في كل المغرب' : locale === 'en' ? 'across Morocco' : 'partout au Maroc' },
    { icon: CreditCard, label: locale === 'ar' ? 'الدفع' : locale === 'en' ? 'Payment' : 'Paiement', sub: locale === 'ar' ? 'عند الاستلام' : locale === 'en' ? 'at delivery (COD)' : 'a la livraison (COD)' },
    { icon: Headphones, label: locale === 'ar' ? 'خدمة العملاء' : locale === 'en' ? 'Customer Service' : 'Service client', sub: '7j/7' },
  ];

  return (
    <div style={{ background: 'var(--black-deep)' }} className="text-[#F2EDE4] min-h-screen">

      {/* HERO */}
      <section className="relative min-h-[90vh] flex items-center py-12 lg:py-20 overflow-hidden">
        {/* Subtle, premium background lighting to prevent flat look */}
        <div className="absolute right-[5%] top-[10%] w-[600px] h-[600px] rounded-full bg-[rgba(201,168,76,0.04)] blur-[150px] pointer-events-none" />
        <div className="absolute left-[-10%] bottom-[10%] w-[500px] h-[500px] rounded-full bg-[rgba(255,255,255,0.02)] blur-[120px] pointer-events-none" />

        <div className="container-seoh w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-13 items-center">
            
            {/* Left Column: Premium Editorial Typography */}
            <div className="lg:col-span-7 space-y-6 sm:space-y-8 animate-fade-in-up">
              {/* Clean uppercase brand tag - NO cheap pulsing dot badge */}
              <span className="font-mono text-[10px] sm:text-xs font-bold tracking-[0.25em] text-[#C9A84C] uppercase block">
                {locale === 'ar' ? 'من سيول إلى الدار البيضاء' : 'DE SEOUL À CASABLANCA'}
              </span>

              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-semibold text-[#F2EDE4] leading-[1.08] tracking-tight max-w-2xl">
                <span className="shimmer-gold font-bold block">{mainTitle}</span>
                {italicTitle && (
                  <span className="block text-[#F2EDE4] italic font-normal mt-2">
                    {italicTitle}
                  </span>
                )}
              </h1>

              <p className="text-sm sm:text-base text-[#9A9590] max-w-lg leading-relaxed font-light font-sans">
                {t('heroSubtitle')}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link href="/shop" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-[10px] font-mono font-bold text-black uppercase tracking-[0.15em] bg-[#C9A84C] hover:bg-[#E8C96A] rounded-full transition-all hover:scale-105 active:scale-95 shadow-[0_4px_20px_rgba(201,168,76,0.25)] w-full sm:w-auto">
                  {t('heroCta')} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <Link href="/story" className="inline-flex items-center justify-center gap-2 px-8 py-3.5 text-[10px] font-mono font-bold text-[#C9A84C] uppercase tracking-[0.15em] border border-[rgba(201,168,76,0.35)] hover:border-[rgba(201,168,76,0.7)] hover:bg-[rgba(201,168,76,0.06)] rounded-full transition-all hover:scale-105 active:scale-95 w-full sm:w-auto">
                  {t('ourStory')}
                </Link>
              </div>
            </div>

            {/* Right Column: Premium framed product image with offset giftset badge */}
            <div className="lg:col-span-5 relative mt-6 lg:mt-0">
              <div className="relative aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/5] rounded-[24px] overflow-hidden border border-[rgba(201,168,76,0.25)] shadow-[0_16px_40px_-8px_rgba(0,0,0,0.8)] group">
                <img
                  src="/images/seoul-casablanca-hero.jpg"
                  alt="SEOH K-Beauty Premium Products"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
              </div>

              {/* Offset card showcasing the gift set box */}
              <div className="absolute -top-4 -left-4 bg-black/90 backdrop-blur-md border border-[rgba(201,168,76,0.3)] rounded-2xl p-3 flex items-center gap-3 shadow-2xl animate-fade-in-up delay-200">
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-[#161616] border border-[#1E1E1E] flex-shrink-0">
                  <img
                    src="/images/giftbox-hero.jpg"
                    alt="SEOH Giftset Box"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-[9px] font-mono text-[#C9A84C] tracking-widest uppercase font-bold">PRESTIGE</p>
                  <p className="text-xs font-serif font-bold text-[#F2EDE4]">Coffret Cadeau</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-20 pointer-events-none">
          <span className="text-[8px] font-mono tracking-[0.3em] text-[rgba(201,168,76,0.7)] uppercase font-bold">SCROLL</span>
          <div className="animate-scroll-caret text-[rgba(201,168,76,0.6)]">
            <ChevronDown className="h-4 w-4" />
          </div>
        </div>
      </section>

      {/* TRUST BAR */}
      <div style={{ background: 'var(--black-surface)', borderTop: '1px solid var(--black-border)', borderBottom: '1px solid var(--black-border)' }}>
        <div className="container-seoh py-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {getTrustItems().map(({ icon: Icon, label, sub }) => (
              <div key={label} className="trust-card flex items-center gap-3 p-3 sm:p-4 rounded-xl bg-[#161616] border border-[#1E1E1E]">
                <div className="w-9 h-9 flex-shrink-0 rounded-xl bg-[rgba(201,168,76,0.10)] border border-[rgba(201,168,76,0.18)] flex items-center justify-center">
                  <Icon className="h-4 w-4 text-[#C9A84C]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#F2EDE4] leading-tight truncate">{label}</p>
                  <p className="text-[10px] text-[#5A5550] font-mono leading-tight truncate">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CATEGORY SPOTLIGHTS */}
      <section className="container-seoh py-16 sm:py-24">
        <div className="flex items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="section-label">RITUELS K-BEAUTY EXCLUSIFS</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">{t('categorySpotlights')}</h2>
            <div className="gold-divider" />
          </div>
          <Link href="/shop" className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            {t('shopAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex sm:grid sm:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible pb-3 sm:pb-0 -mx-5 px-5 sm:mx-0 sm:px-0 scrollbar-thin">
          {[
            { href: '/shop?category=skincare', img: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80', tag: 'Collection Eclat', title: t('skincare'), desc: 'Hydratation profonde, ampoules apaisantes et essences de Seoul.' },
            { href: '/shop?category=cosmetics', img: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80', tag: 'Glass Skin Finish', title: t('cosmetics'), desc: 'Teint parfait cushion, encres a levres et textures ultra-legeres.' },
            { href: '/shop?category=gift-sets', img: '/images/giftbox-hero.jpg', tag: 'Pret a Offrir', title: t('giftSets'), desc: 'Des coffrets prestige exclusifs alliant rituels et ecrins luxueux.' },
          ].map(({ href, img, tag, title, desc }) => (
            <Link key={href} href={href} className="group relative flex-shrink-0 w-[72vw] sm:w-auto h-[380px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.45)] cursor-pointer shadow-xl transition-all duration-300">
              <img src={img} alt={title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent flex flex-col justify-end p-6 gap-2">
                <span className="text-[9px] font-mono text-[#E8C96A] uppercase tracking-widest font-bold">{tag}</span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white group-hover:text-[#C9A84C] transition-colors">{title}</h3>
                <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed">{desc}</p>
                <div className="flex items-center gap-1.5 mt-1 text-[#C9A84C] text-xs font-mono font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="uppercase tracking-widest">{t('shopAll')}</span><ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>

        <Link href="/shop" className="flex sm:hidden items-center justify-center gap-1.5 mt-6 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
          {t('shopAll')} <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </section>

      {/* SKIN CONCERN SOLVER */}
      <section style={{ background: 'var(--black-surface)', borderTop: '1px solid var(--black-border)', borderBottom: '1px solid var(--black-border)' }} className="py-16 sm:py-20">
        <div className="container-seoh">
          <SkinConcernFilter selectedConcern={selectedConcern} onSelectConcern={(c) => setSelectedConcern(c)} />
          <div className="mt-8 sm:mt-12">
            {concernProducts.length === 0 ? (
              <div className="text-center py-16 text-[#5A5550] font-serif text-sm">Aucun produit disponible.</div>
            ) : (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                {concernProducts.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
            {concernProducts.length > 0 && (
              <div className="text-center mt-8">
                <button onClick={() => router.push('/shop?concern=' + selectedConcern)} className="inline-flex items-center gap-2 text-sm font-serif font-medium text-[#E8C96A] hover:text-[#C9A84C] transition-colors">
                  <span>Voir tous les produits</span><ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* BEST SELLERS */}
      <section className="container-seoh py-16 sm:py-24">
        <div className="flex items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="section-label">PLEBISCITES PAR NOS CLIENTES</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">{t('bestSellers')}</h2>
            <div className="gold-divider" />
          </div>
          <Link href="/shop" className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            {t('shopAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
          {bestSellers.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        <div className="flex sm:hidden justify-center mt-6">
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            Voir tout <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* UGC VIDEOS */}
      {productVideos.length > 0 && (
        <section style={{ background: 'var(--black-surface)', borderTop: '1px solid var(--black-border)' }} className="py-16 sm:py-20 overflow-hidden">
          <div className="container-seoh">
            <div className="flex items-end justify-between mb-8 sm:mb-12">
              <div>
                <span className="section-label">UGC REELS</span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#F2EDE4] mt-2">{t('ugcTitle')}</h2>
                <p className="text-xs text-[#5A5550] mt-1.5 font-mono">{t('ugcSub')}</p>
              </div>
              <div className="flex gap-2">
                {(['left','right'] as const).map(dir => (
                  <button key={dir} onClick={() => handleUgcScroll(dir)} className="p-2.5 rounded-full border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.4)] hover:bg-[rgba(201,168,76,0.06)] transition-all text-[#9A9590] hover:text-[#F2EDE4]">
                    {dir === 'left' ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            </div>
            <div ref={ugcScrollRef} className="flex overflow-x-auto gap-4 pb-6 scrollbar-thin" style={{ scrollbarWidth: 'none' }}>
              {productVideos.map((video) => (
                <div key={video.id} className="w-[260px] flex-shrink-0 bg-[#161616] rounded-2xl border border-[#1E1E1E] p-3 flex flex-col gap-3 hover:border-[rgba(201,168,76,0.3)] transition-all group">
                  <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-black">
                    <video src={video.videoUrl} loop muted playsInline autoPlay className="w-full h-full object-cover" />
                    <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-sm p-1.5 rounded-full">
                      <VolumeX className="h-3 w-3 text-white/70" />
                    </div>
                  </div>
                  {video.product && (
                    <div onClick={() => router.push('/shop')} className="flex items-center gap-2.5 cursor-pointer bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(201,168,76,0.05)] p-2.5 rounded-xl border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.25)] transition-all">
                      <div className="w-9 h-9 rounded-lg overflow-hidden bg-[#1E1E1E] flex-shrink-0">
                        <img src={video.product.images?.[0] ?? ''} alt={video.product.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs font-serif font-bold text-[#F2EDE4] truncate group-hover:text-[#C9A84C] transition-colors">{video.product.name}</h4>
                        <p className="text-[10px] font-mono text-[#E8C96A]">{video.product.price} MAD</p>
                      </div>
                      <Play className="h-3 w-3 text-[#C9A84C] fill-current flex-shrink-0" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TESTIMONIALS */}
      {testimonials.length > 0 && (
        <section style={{ borderTop: '1px solid var(--black-border)' }} className="py-16 sm:py-24">
          <div className="container-seoh">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="section-label">{t('expertRecom')}</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">L&apos;Appui Dermatologique Certifie</h2>
              <p className="text-sm text-[#5A5550] mt-2.5 font-medium">{t('expertSub')}</p>
              <div className="gold-divider mx-auto" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {testimonials.map((test) => (
                <div key={test.id} className="glass-dark rounded-2xl p-6 flex flex-col gap-5 hover:border-[rgba(201,168,76,0.25)] transition-all" style={{ border: '1px solid #1E1E1E' }}>
                  <div className="font-serif text-6xl text-[rgba(201,168,76,0.18)] leading-none select-none -mb-3">&ldquo;</div>
                  <p className="text-sm text-[#9A9590] font-serif leading-relaxed italic flex-grow">{test.quote}</p>
                  <div className="flex items-center gap-3 pt-4 border-t border-[#1E1E1E]">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-[#161616] border-2 border-[rgba(201,168,76,0.4)] flex-shrink-0">
                      <img src={test.photoUrl ?? 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=100&q=80'} alt={test.name} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-serif text-sm font-bold text-[#F2EDE4]">{test.name}</h4>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star className="h-3 w-3 text-[#E8C96A] fill-current" />
                        <span className="text-[9px] font-mono text-[#C9A84C] uppercase tracking-wider font-bold">Expert Certifie</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* STORY BANNER */}
      <section style={{ background: 'var(--black-surface)', borderTop: '1px solid var(--black-border)' }} className="py-16 sm:py-24 overflow-hidden">
        <div className="container-seoh">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            <div className="lg:col-span-7 space-y-5">
              <span className="section-label">CONNEXION DEUX CULTURES</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] leading-tight">{t('storySubtitle')}</h2>
              <div className="gold-divider" />
              <p className="text-base text-[#9A9590] font-serif leading-relaxed">{t('storyText1')}</p>
              <p className="text-sm text-[#5A5550] font-serif leading-relaxed">{t('storyText2')}</p>
              <div className="flex items-center gap-8 pt-5 border-t border-[#1E1E1E]">
                {[{ name: 'Bououmi Hajar', role: 'Co-fondatrice' }, { name: 'Rifad Oussama', role: 'Co-fondateur' }].map(({ name, role }, i) => (
                  <div key={name} className="flex items-center gap-4">
                    {i > 0 && <div className="h-10 w-px bg-[#1E1E1E]" />}
                    <div>
                      <h4 className="text-sm font-serif font-bold text-[#F2EDE4]">{name}</h4>
                      <p className="text-[9px] font-mono text-[#C9A84C] tracking-wider uppercase font-bold mt-0.5">{role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-5 relative">
              <div className="absolute -inset-3 bg-gradient-to-tr from-[#C9A84C]/15 to-[#E8C96A]/10 rounded-3xl blur-2xl" />
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[rgba(201,168,76,0.25)] shadow-2xl">
                <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" alt="Co-founders" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent flex items-end p-5">
                  <div className="flex items-center gap-2">
                    <Heart className="h-3.5 w-3.5 text-red-500 fill-red-500" />
                    <span className="text-[9px] font-mono font-bold tracking-widest uppercase text-white">Connecting Seoul with Morocco</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section style={{ borderTop: '1px solid var(--black-border)' }} className="py-16 sm:py-24">
        <div className="container-seoh">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <span className="section-label">INFOS UTILES</span>
              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">{t('faqTitle')}</h2>
              <p className="text-sm text-[#5A5550] mt-2.5">{t('faqSub')}</p>
              <div className="gold-divider mx-auto" />
            </div>
            <div className="space-y-3">
              {faqs.map((faq, i) => (
                <div key={i} className="rounded-xl border transition-all duration-200" style={{ background: openFaq === i ? 'var(--black-raised)' : 'var(--black-surface)', borderColor: openFaq === i ? 'rgba(201,168,76,0.3)' : 'var(--black-border)' }}>
                  <button onClick={() => setOpenFaq(openFaq === i ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left">
                    <div className="flex items-start gap-3">
                      <span className="text-[#C9A84C] font-mono text-xs font-bold mt-0.5 flex-shrink-0">Q.</span>
                      <span className="font-serif text-sm sm:text-base font-semibold text-[#F2EDE4]">{locale === 'ar' ? faq.questionAr : faq.questionFr}</span>
                    </div>
                    <ChevronDown className={"h-4 w-4 text-[#C9A84C] flex-shrink-0 transition-transform duration-200" + (openFaq === i ? ' rotate-180' : '')} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 pl-11 animate-fade-in-up">
                      <div className="border-l-2 border-[rgba(201,168,76,0.35)] pl-4">
                        <p className="text-sm text-[#9A9590] font-serif leading-relaxed">{locale === 'ar' ? faq.answerAr : faq.answerFr}</p>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}