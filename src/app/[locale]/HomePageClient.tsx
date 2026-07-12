'use client';

import { useState, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { Link, useRouter } from '@/i18n/routing';
import ProductCard from '@/components/ProductCard';
import SkinConcernFilter from '@/components/SkinConcernFilter';
import { ArrowRight, Heart, VolumeX, Star, Play, ChevronLeft, ChevronRight } from 'lucide-react';

export default function HomePageClient({ products, testimonials, productVideos }: { products: any[], testimonials: any[], productVideos: any[] }) {
  const t = useTranslations('Index');
  const locale = useLocale();
  const router = useRouter();

  const titleParts = t('heroTitle').split(':');
  const mainTitle = titleParts[0] || '';
  const italicTitle = titleParts[1] ? titleParts[1].trim() : '';
  
  const [selectedConcern, setSelectedConcern] = useState('all');

  const ugcScrollRef = useRef<HTMLDivElement>(null);

  const concernProducts = products
    .filter(p => selectedConcern === 'all' || p.skinConcern === selectedConcern)
    .slice(0, 4);

  const bestSellers = products
    .filter(p => p.category?.slug === 'skincare' || p.category?.slug === 'cosmetics')
    .slice(0, 4);

  const faqs = [
    {
      q: locale === 'ar' ? 'ما هي خيارات التوصيل المتوفرة في المغرب؟' : "Quels sont les délais et tarifs de livraison au Maroc ?",
      a: locale === 'ar' 
        ? 'نحن نشحن من مستودعنا في الدار البيضاء. التوصيل في الدار البيضاء يستغرق 24 ساعة (30 درهم أو مجاني للطلبات فوق 500 درهم). للمدن الأخرى (الرباط، مراكش، طنجة، فاس...) يستغرق التوصيل 24 إلى 48 ساعة.' 
        : "Nous livrons partout au Maroc depuis nos bureaux de Casablanca. La livraison est de 24h à Casablanca (tarif 30 DH, gratuite dès 500 DH d'achat). Pour le reste du Maroc (Rabat, Marrakech, Tanger, Fès, Agadir, etc.), elle prend 24h à 48h."
    },
    {
      q: locale === 'ar' ? 'كيف يعمل الدفع عند الاستلام؟' : "Comment fonctionne le paiement à la livraison (COD) ?",
      a: locale === 'ar'
        ? 'الدفع عند الاستلام (Cash on Delivery) هو طريقتنا الآمنة. تقوم بالطلب على الموقع، ثم نتصل بك لتأكيد الطلب وشحنه. تقوم بالدفع نقداً لمندوب التوصيل فقط عند استلام منتجاتك الأصلية في يدك.'
        : "Le paiement se fait entièrement en espèces (Cash on Delivery) au moment où le livreur vous remet votre colis. C'est la méthode la plus sûre et transparente pour vous : vous vérifiez et payez à réception."
    },
    {
      q: locale === 'ar' ? 'هل منتجاتكم أصلية 100٪؟' : "Vos produits K-Beauty sont-ils 100% authentiques ?",
      a: locale === 'ar'
        ? 'نعم، بكل تأكيد. يتم شراء جميع منتجاتنا مباشرة من الموزعين الرسميين في سيول، كوريا الجنوبية. يتم فحص كل منتج واعتماده من قبل أخصائيينا قبل إرساله إليكم.'
        : "Absolument. 100% de nos produits proviennent directement des circuits officiels des marques à Séoul, en Corée du Sud. Nous garantissons une traçabilité parfaite de chaque référence."
    },
    {
      q: locale === 'ar' ? 'ما هي سياسة الإرجاع الخاصة بكم؟' : "Quelle est votre politique de retour ?",
      a: locale === 'ar'
        ? 'إذا غيرت رأيك، يمكنك إرجاع المنتج في غضون 7 أيام من تاريخ الاستلام، بشرط أن يكون المنتج غير مفتوح وفي غلافه الأصلي مع الفاتورة. يرجى الاتصال بنا عبر الواتساب للترتيب.'
        : "Vous disposez d'un délai de 7 jours après réception pour retourner votre produit s'il n'a pas été ouvert, s'il est dans son emballage d'origine scellé et accompagné de sa preuve d'achat."
    }
  ];

  const handleUgcScroll = (direction: 'left' | 'right') => {
    if (ugcScrollRef.current) {
      const scrollAmount = 320;
      ugcScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="bg-[#050505] text-white min-h-screen">
      
      {/* 1. Hero Section */}
      <section className="relative min-h-[92vh] flex items-center bg-black overflow-hidden py-16 sm:py-24">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=1920&q=80" 
            alt="De Séoul à Casablanca"
            className="w-full h-full object-cover object-center lg:object-[80%_center]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050505] via-black/90 sm:via-black/80 to-transparent rtl:bg-gradient-to-l rtl:from-[#050505] rtl:via-black/90 rtl:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/60" />
          
          <div className="absolute right-[-5%] top-[15%] w-[450px] h-[450px] rounded-full bg-[#cca43b]/10 blur-[120px] pointer-events-none mix-blend-screen hidden lg:block" />
          <div className="absolute right-[20%] bottom-[10%] w-[300px] h-[300px] rounded-full bg-amber-950/20 blur-[80px] pointer-events-none mix-blend-screen hidden lg:block" />
        </div>

        <div className="absolute top-0 right-0 w-80 h-80 opacity-15 pointer-events-none z-10 hidden md:block">
          <svg viewBox="0 0 120 120" fill="none" stroke="#cca43b" strokeWidth="0.5" className="w-full h-full">
            <path d="M120,0 C100,0 75,10 65,30 C55,50 40,80 0,120" />
            <path d="M120,0 C105,5 85,25 80,45 C75,65 60,100 0,120" />
            <circle cx="105" cy="15" r="1.5" fill="#cca43b" />
            <circle cx="85" cy="35" r="1" fill="#cca43b" />
            <circle cx="65" cy="65" r="0.7" fill="#cca43b" />
          </svg>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-left rtl:text-right flex flex-col items-start rtl:items-end space-y-6 sm:space-y-8">
          
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-medium tracking-tight leading-[1.1] max-w-3xl text-left rtl:text-right">
            <span className="block text-[#cca43b] font-semibold">{mainTitle}:</span>
            {italicTitle && (
              <span className="block text-white italic font-normal mt-2 sm:mt-3 leading-tight font-serif">
                {italicTitle}
              </span>
            )}
          </h1>

          <p className="text-sm sm:text-base md:text-lg text-gray-300/90 max-w-xl text-left rtl:text-right font-sans leading-relaxed font-light tracking-wide">
            {t('heroSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center sm:items-start rtl:sm:items-end gap-4 pt-2 w-full sm:w-auto">
            <Link
              href="/shop"
              className="cursor-pointer w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-xs font-mono font-bold text-black uppercase tracking-widest bg-[#cca43b] hover:bg-[#e5c56c] transition-all rounded-sm shadow-xl hover:scale-105 active:scale-95 duration-250"
            >
              {t('heroCta')}
            </Link>

            <Link
              href="/story"
              className="cursor-pointer w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-xs font-mono font-bold text-[#cca43b] hover:text-white uppercase tracking-widest bg-transparent border border-[#cca43b] hover:border-white hover:bg-white/5 transition-all rounded-sm hover:scale-105 active:scale-95 duration-250"
            >
              {t('ourStory')}
            </Link>
          </div>

        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center z-20 pointer-events-none">
          <span className="text-[8px] sm:text-[9px] font-mono tracking-[0.3em] text-[#cca43b]/80 uppercase animate-pulse font-extrabold">SCROLL</span>
          <div className="w-[1px] h-10 bg-gradient-to-b from-[#cca43b] to-transparent mt-2" />
        </div>
      </section>

      {/* 2. Category Spotlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14">
          <div>
            <span className="text-xs sm:text-sm font-mono tracking-[0.3em] font-extrabold uppercase text-[#cca43b]">RITUELS K-BEAUTY EXCLUSIFS</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-2">
              {t('categorySpotlights')}
            </h2>
          </div>
          <Link 
            href="/shop"
            className="cursor-pointer text-[#cca43b] hover:text-[#e5c56c] text-sm sm:text-base font-mono font-bold tracking-widest uppercase flex items-center space-x-2 mt-4 md:mt-0 transition-colors"
          >
            <span>{t('shopAll')}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <Link 
            href="/shop?category=skincare"
            className="group relative h-[420px] rounded-2xl overflow-hidden border-2 border-[#cca43b]/10 hover:border-[#cca43b]/60 cursor-pointer shadow-xl transition-all duration-300"
          >
            <img 
              src="https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&w=600&q=80" 
              alt="Skincare Category"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent flex flex-col justify-end p-8 space-y-3 text-left">
              <span className="text-xs font-mono text-[#e5c56c] uppercase tracking-widest font-extrabold">Collection Éclat</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#cca43b] transition-colors">{t('skincare')}</h3>
              <p className="text-sm text-gray-200 line-clamp-3 leading-relaxed font-semibold">Hydratation profonde, ampoules apaisantes et essences réparatrices précieuses de Séoul.</p>
            </div>
          </Link>

          {/* Card 2 */}
          <Link 
            href="/shop?category=cosmetics"
            className="group relative h-[420px] rounded-2xl overflow-hidden border-2 border-[#cca43b]/10 hover:border-[#cca43b]/60 cursor-pointer shadow-xl transition-all duration-300"
          >
            <img 
              src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80" 
              alt="Cosmetics Category"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent flex flex-col justify-end p-8 space-y-3 text-left">
              <span className="text-xs font-mono text-[#e5c56c] uppercase tracking-widest font-extrabold">Glass Skin Finish</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#cca43b] transition-colors">{t('cosmetics')}</h3>
              <p className="text-sm text-gray-200 line-clamp-3 leading-relaxed font-semibold">Teint parfait cushion, encres à lèvres veloutées et textures d'exception ultra-légères.</p>
            </div>
          </Link>

          {/* Card 3 */}
          <Link 
            href="/shop?category=gift-sets"
            className="group relative h-[420px] rounded-2xl overflow-hidden border-2 border-[#cca43b]/10 hover:border-[#cca43b]/60 cursor-pointer shadow-xl transition-all duration-300"
          >
            <img 
              src="https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=600&q=80" 
              alt="Gift Sets Category"
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-transparent flex flex-col justify-end p-8 space-y-3 text-left">
              <span className="text-xs font-mono text-[#e5c56c] uppercase tracking-widest font-extrabold">Prêt à Offrir</span>
              <h3 className="font-serif text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#cca43b] transition-colors">{t('giftSets')}</h3>
              <p className="text-sm text-gray-200 line-clamp-3 leading-relaxed font-semibold">Des coffrets prestige exclusifs alliant rituels complets raffinés et écrins luxueux.</p>
            </div>
          </Link>
        </div>
      </section>

      {/* 3. Skin Concern Solver */}
      <section className="bg-neutral-950/70 py-20 border-y border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SkinConcernFilter 
            selectedConcern={selectedConcern} 
            onSelectConcern={(concern) => setSelectedConcern(concern)} 
          />
          
          <div className="mt-12">
            {concernProducts.length === 0 ? (
              <div className="text-center py-16 text-gray-400 font-serif">
                Aucun produit ne correspond à cette problématique de peau actuellement.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {concernProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
            
            {concernProducts.length > 0 && (
              <div className="text-center mt-12">
                <button
                  onClick={() => router.push(`/shop?concern=${selectedConcern}`)}
                  className="cursor-pointer inline-flex items-center space-x-2 text-sm font-serif font-semibold text-[#e5c56c] hover:text-[#cca43b] transition-colors"
                >
                  <span>Voir tous les produits pour cette préoccupation</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Best Sellers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-xl mx-auto mb-16">
          <span className="text-xs sm:text-sm font-mono tracking-[0.3em] font-extrabold uppercase text-[#cca43b]">PLÉBISCITÉS PAR NOS CLIENTES</span>
          <h2 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-white mt-2">
            {t('bestSellers')}
          </h2>
          <div className="w-16 h-1 bg-[#cca43b] mx-auto mt-4" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bestSellers.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* 5. UGC Video Carousel */}
      {productVideos.length > 0 && (
        <section className="bg-black py-20 border-t border-neutral-900 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            
            <div className="flex items-end justify-between mb-12">
              <div>
                <span className="text-[10px] font-mono tracking-[0.25em] uppercase text-[#cca43b]">UGC REELS</span>
                <h2 className="font-serif text-3xl font-bold text-white mt-1">
                  {t('ugcTitle')}
                </h2>
                <p className="text-xs text-gray-500 mt-2">{t('ugcSub')}</p>
              </div>
              
              <div className="flex space-x-2">
                <button 
                  onClick={() => handleUgcScroll('left')}
                  className="p-2.5 rounded-full border border-neutral-800 hover:border-[#cca43b] hover:bg-neutral-900 transition-all text-gray-300 hover:text-white"
                  aria-label="Scroll left"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button 
                  onClick={() => handleUgcScroll('right')}
                  className="p-2.5 rounded-full border border-neutral-800 hover:border-[#cca43b] hover:bg-neutral-900 transition-all text-gray-300 hover:text-white"
                  aria-label="Scroll right"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div 
              ref={ugcScrollRef}
              className="flex overflow-x-auto space-x-6 pb-8 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-neutral-800"
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            >
              {productVideos.map((video) => (
                <div 
                  key={video.id}
                  className="w-[280px] flex-shrink-0 bg-neutral-950/80 rounded-2xl border border-neutral-900 p-3.5 flex flex-col space-y-4 shadow-lg hover:border-[#cca43b]/40 transition-all group"
                >
                  <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-black border border-neutral-900">
                    <video
                      src={video.videoUrl}
                      loop
                      muted
                      playsInline
                      autoPlay
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm p-1.5 rounded-full text-white/80 pointer-events-none">
                      <VolumeX className="h-3.5 w-3.5" />
                    </div>
                  </div>

                  {video.product && (
                    <div 
                      onClick={() => router.push(`/shop`)}
                      className="flex items-center space-x-3 cursor-pointer bg-black/40 hover:bg-black/80 p-2.5 rounded-xl border border-neutral-900 hover:border-[#cca43b]/30 transition-all"
                    >
                      <div className="w-10 h-10 rounded-md overflow-hidden bg-neutral-900 flex-shrink-0 border border-neutral-800">
                        <img 
                          src={video.product.images?.[0] || 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be'} 
                          alt={video.product.name} 
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <div className="flex-grow min-w-0">
                        <h4 className="text-xs font-serif font-bold text-white truncate group-hover:text-[#cca43b] transition-colors">
                          {video.product.name}
                        </h4>
                        <p className="text-[10px] font-mono text-[#e5c56c] font-semibold">
                          {video.product.price} MAD
                        </p>
                      </div>
                      <div className="p-1.5 rounded-full bg-[#cca43b]/10 text-[#cca43b] group-hover:bg-[#cca43b] group-hover:text-black transition-colors">
                        <Play className="h-2.5 w-2.5 fill-current" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Expert Endorsements */}
      {testimonials.length > 0 && (
        <section className="bg-neutral-950/60 py-24 border-t border-neutral-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs sm:text-sm font-mono tracking-[0.3em] font-extrabold uppercase text-[#cca43b]">{t('expertRecom')}</span>
              <h2 className="font-serif text-3xl sm:text-5xl font-extrabold text-white mt-2">
                L'Appui Dermatologique Certifié
              </h2>
              <p className="text-sm sm:text-base text-gray-400 mt-2.5 font-medium">{t('expertSub')}</p>
              <div className="w-16 h-1 bg-[#cca43b] mx-auto mt-4" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {testimonials.map((test) => (
                <div 
                  key={test.id}
                  className="bg-black/40 border-2 border-neutral-900 hover:border-[#cca43b]/40 rounded-2xl p-7 flex flex-col space-y-6 shadow-md transition-all relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-16 h-16 pointer-events-none" style={{ background: 'radial-gradient(circle at top right, rgba(204,164,59,0.08) 0%, transparent 70%)' }} />
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 rounded-full overflow-hidden bg-neutral-900 border-2 border-[#cca43b]/60 flex-shrink-0">
                      <img 
                        src={test.photoUrl || 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=100&q=80'} 
                        alt={test.name} 
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover" 
                      />
                    </div>
                    <div>
                      <h4 className="font-serif text-base sm:text-lg font-extrabold text-white leading-tight">{test.name}</h4>
                      <div className="flex items-center space-x-1 mt-1 text-[#e5c56c]">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="text-xs font-mono tracking-widest text-[#cca43b] uppercase font-bold">Expert Certifié</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-gray-200 font-serif leading-relaxed italic flex-grow">
                    "{test.quote}"
                  </p>
                  
                  <div className="pt-4 border-t border-neutral-900/60 flex items-center justify-between text-xs font-mono text-gray-400 font-bold">
                    <span>SEOH K-Beauty Care</span>
                    <span>Casablanca / Seoul</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Our Story Banner */}
      <section className="relative py-24 bg-black overflow-hidden border-t border-neutral-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            <div className="lg:col-span-7 space-y-6 text-left">
              <span className="text-xs sm:text-sm font-mono tracking-[0.3em] font-extrabold uppercase text-[#cca43b]">CONNEXION DEUX CULTURES</span>
              <h2 className="font-serif text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
                {t('storySubtitle')}
              </h2>
              <div className="w-24 h-1 bg-[#cca43b]" />
              
              <p className="text-base sm:text-lg text-gray-200 font-serif leading-relaxed font-medium">
                {t('storyText1')}
              </p>
              
              <p className="text-sm sm:text-base text-gray-300 font-serif leading-relaxed font-normal">
                {t('storyText2')}
              </p>

              <div className="flex items-center space-x-8 pt-6 border-t border-neutral-900/60">
                <div>
                  <h4 className="text-sm sm:text-base font-serif font-bold text-white">Bououmi Hajar</h4>
                  <p className="text-xs font-mono text-[#cca43b] tracking-wider uppercase font-extrabold">Co-fondatrice</p>
                </div>
                <div className="h-10 w-[1px] bg-neutral-900" />
                <div>
                  <h4 className="text-sm sm:text-base font-serif font-bold text-white">Rifad Oussama</h4>
                  <p className="text-xs font-mono text-[#cca43b] tracking-wider uppercase font-extrabold">Co-fondateur</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative">
              <div className="absolute -inset-1.5 bg-gradient-to-tr from-[#cca43b] to-[#e5c56c] rounded-2xl opacity-20 blur-md" />
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-[#cca43b]/30 shadow-2xl bg-neutral-950">
                <img 
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80" 
                  alt="Co-founders and Brand Ethos"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-6">
                  <div className="flex items-center space-x-2 text-white">
                    <Heart className="h-4 w-4 text-red-500 fill-current" />
                    <span className="text-xs font-mono font-bold tracking-widest uppercase">Connecting Seoul with Morocco</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 8. FAQ Accordion Section */}
      <section className="bg-neutral-950/70 py-24 border-t border-neutral-900">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center mb-16">
            <span className="text-xs sm:text-sm font-mono tracking-[0.3em] font-extrabold uppercase text-[#cca43b]">INFOS UTILES</span>
            <h2 className="font-serif text-3xl sm:text-5xl font-extrabold text-white mt-2">
              {t('faqTitle')}
            </h2>
            <p className="text-sm sm:text-base text-gray-400 mt-2.5 font-medium">{t('faqSub')}</p>
            <div className="w-16 h-1 bg-[#cca43b] mx-auto mt-4" />
          </div>

          <div className="space-y-5">
            {faqs.map((faq, i) => (
              <div 
                key={i}
                className="bg-black/40 border-2 border-neutral-900 rounded-xl p-6 hover:border-[#cca43b]/40 transition-all text-left"
              >
                <h3 className="font-serif text-base sm:text-lg font-extrabold text-white mb-3 flex items-center space-x-2.5">
                  <span className="text-[#cca43b] font-mono">Q.</span>
                  <span>{faq.q}</span>
                </h3>
                <div className="pl-6 border-l-2 border-[#cca43b]/40">
                  <p className="text-sm sm:text-base text-gray-300 font-serif leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>

    </div>
  );
}
