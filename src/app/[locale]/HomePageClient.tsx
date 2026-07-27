'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Link } from '@/i18n/routing';
import ProductCard from '@/components/ProductCard';
import { VIDEOS_PER_PAGE } from '@/lib/videos';
import { REVIEWS_PER_PAGE } from '@/lib/reviews';
import {
  ArrowRight, Play, Volume2, VolumeX, Star,
  Package, Truck, CreditCard, Headphones, ChevronDown
} from 'lucide-react';

interface Product { id: string; name: string; price: number; images: string[]; skinConcern?: string | null; category: { slug: string }; slug: string; stock: number; }
interface Testimonial { id: string; name: string; quote: string; photoOrVideoUrl: string; rating: number }
interface VideoProduct { id: string; name: string; slug: string; price: number; images: string[] }
interface BeautyVideo { id: string; videoUrl: string; product: VideoProduct | null }
interface FAQ { id: string; questionFr: string; answerFr: string; questionEn: string; answerEn: string; questionAr: string; answerAr: string; order: number; isActive: boolean; }

function ViewportVideo({
  src,
  muted,
  className,
  ariaLabel,
  active,
  onActivate,
}: {
  src: string;
  muted: boolean;
  className: string;
  ariaLabel: string;
  active: boolean;
  onActivate: () => void;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [inViewport, setInViewport] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const observer = new IntersectionObserver(([entry]) => {
      setInViewport(entry.isIntersecting && entry.intersectionRatio >= 0.2);
    }, { threshold: 0.2 });

    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (!active || !inViewport) {
      video.pause();
      video.load();
      return;
    }

    void video.play().catch(() => undefined);
  }, [active, inViewport, src]);

  return (
    <div className="relative h-full w-full">
      <video
        ref={videoRef}
        src={active && inViewport ? src : undefined}
        loop
        muted={muted}
        playsInline
        preload="none"
        aria-label={active ? ariaLabel : undefined}
        aria-hidden={!active}
        className={className}
      />
      {!active && (
        <button
          type="button"
          onClick={onActivate}
          aria-label={ariaLabel}
          className="absolute inset-0 z-10 flex items-center justify-center bg-[#080808] text-[#E8C96A] transition-colors hover:bg-[#111111] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#E8C96A]"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(201,168,76,0.45)] bg-[rgba(201,168,76,0.12)]">
            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}

export default function HomePageClient({ products, testimonials, beautyVideos, faqs }: { products: Product[], testimonials: Testimonial[], beautyVideos: BeautyVideo[], faqs: FAQ[] }) {
  const t = useTranslations('Index');
  const locale = useLocale();

  const titleParts = t('heroTitle').split(':');
  const mainTitle = titleParts[0] || '';
  const italicTitle = titleParts[1] ? titleParts[1].trim() : '';

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [videoWithSound, setVideoWithSound] = useState<string | null>(null);
  const [activeVideoId, setActiveVideoId] = useState<string | null>(() => beautyVideos[0]?.id ?? null);
  const [visibleVideoCount, setVisibleVideoCount] = useState(VIDEOS_PER_PAGE);
  const [visibleReviewCount, setVisibleReviewCount] = useState(REVIEWS_PER_PAGE);

  const featuredProducts = products.slice(0, 4);
  const visibleReviews = testimonials.slice(0, visibleReviewCount);
  const hasMoreReviews = visibleReviewCount < testimonials.length;
  const visibleVideos = beautyVideos.slice(0, visibleVideoCount);
  const hasMoreVideos = visibleVideoCount < beautyVideos.length;
  const formatVideoPrice = (price: number) => new Intl.NumberFormat(locale, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(price);

  const getTrustItems = () => [
    { icon: Package, label: t('trustAuthentic'), sub: t('trustFromKorea') },
    { icon: Truck, label: t('trustDelivery'), sub: t('trustAcrossMorocco') },
    { icon: CreditCard, label: t('trustPayment'), sub: t('trustOnDelivery') },
    { icon: Headphones, label: t('trustService'), sub: t('trustAlways') },
  ];

  const faqCopy = (faq: FAQ) => locale === 'ar'
    ? { question: faq.questionAr, answer: faq.answerAr }
    : locale === 'en'
      ? { question: faq.questionEn || faq.questionFr, answer: faq.answerEn || faq.answerFr }
      : { question: faq.questionFr, answer: faq.answerFr };

  return (
    <div style={{ background: 'var(--black-deep)' }} className="text-[#F2EDE4] min-h-screen">

      {/* HERO */}
      <section className="relative flex min-h-[calc(100svh-92px)] items-center overflow-hidden py-12 sm:min-h-[calc(100svh-104px)] sm:py-24">
        {/* Background Image */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/seoul-casablanca-hero.jpg"
            alt="SEOH K-Beauty Hero Background"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center lg:object-[center_30%]"
          />
          {/* Gradients for high legibility */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/80 md:via-black/70 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/45" />
        </div>

        <div className="container-seoh w-full relative z-10">
          <div className="max-w-2xl space-y-6 sm:space-y-8 animate-fade-in-up">
            
            {/* Elegant Colored Serif Typography */}
            {locale === 'fr' ? (
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15] max-w-xl">
                <span className="text-[#F2EDE4] block">
                  De Séoul à <span className="text-[#C9A84C]">Casablanca:</span>
                </span>
                <span className="block text-[#F2EDE4] italic font-normal mt-1 text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-tight">
                  L&apos;excellence de la <span className="text-[#C9A84C] not-italic font-bold">K-Beauty</span>
                </span>
              </h1>
            ) : (
              <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.15] max-w-xl">
                <span className="shimmer-gold block">{mainTitle}</span>
                {italicTitle && (
                  <span className="block text-[#F2EDE4] italic font-normal mt-2 leading-tight">
                    {italicTitle}
                  </span>
                )}
              </h1>
            )}

            {/* Gold horizontal divider */}
            <div className="w-16 h-0.5 bg-[#C9A84C]" />

            <p className="text-sm sm:text-base text-[#9A9590] max-w-md leading-relaxed font-light">
              {t('heroSubtitle')}
            </p>

            <div className="max-w-[280px] w-full">
              <Link
                href="/shop"
                className="bg-[#C9A84C] hover:bg-[#E8C96A] text-[#080808] font-mono text-[10px] font-bold tracking-[0.18em] uppercase py-4 px-6 rounded-[4px] flex items-center justify-between transition-all hover:translate-x-1 group shadow-[0_4px_20px_rgba(201,168,76,0.15)] w-full"
              >
                <span>{t('heroCta')}</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 z-20 pointer-events-none">
          <span className="text-[8px] font-mono tracking-[0.3em] text-[rgba(201,168,76,0.7)] uppercase font-bold">{t('scroll')}</span>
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

      {/* BEAUTY IN MOTION — standalone vertical videos managed from Admin */}
      {beautyVideos.length > 0 && (
        <section className="border-b border-[#1E1E1E] bg-[#0E0E0E] py-16 sm:py-24">
          <div className="container-seoh">
            <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
              <span className="section-label">{t('videoEyebrow')}</span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#F2EDE4] sm:text-4xl">{t('ugcTitle')}</h2>
              <p className="mt-3 text-sm leading-relaxed text-[#77716B]">{t('ugcSub')}</p>
              <div className="gold-divider mx-auto" />
            </div>

            <div className="mobile-video-rail -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pb-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0">
              {visibleVideos.map((video, index) => (
                <article key={video.id} className="group w-[78vw] max-w-[300px] shrink-0 snap-start overflow-hidden rounded-[20px] border border-[#242424] bg-[#080808] shadow-[0_18px_50px_rgba(0,0,0,0.35)] hover:border-[rgba(201,168,76,0.4)] sm:mx-auto sm:w-full sm:max-w-[340px]" style={{ contain: 'layout style paint' }}>
                  <div className="relative aspect-[9/16] overflow-hidden bg-black">
                    <ViewportVideo
                      src={video.videoUrl}
                      muted={videoWithSound !== video.id}
                      ariaLabel={t('beautyVideoLabel', { number: index + 1 })}
                      active={activeVideoId === video.id}
                      onActivate={() => setActiveVideoId(video.id)}
                      className="h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/65 to-transparent" />
                    {activeVideoId === video.id && (
                      <button
                        type="button"
                        onClick={() => setVideoWithSound((current) => current === video.id ? null : video.id)}
                        aria-label={videoWithSound === video.id ? t('muteVideo') : t('unmuteVideo')}
                        className="absolute end-3 top-3 z-20 rounded-full border border-white/10 bg-black/75 p-2.5 transition-colors hover:bg-black/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A]"
                      >
                        {videoWithSound === video.id ? <Volume2 className="h-4 w-4 text-white" /> : <VolumeX className="h-4 w-4 text-white" />}
                      </button>
                    )}
                    <span className="absolute bottom-4 start-4 font-mono text-[9px] font-bold uppercase tracking-[0.16em] text-[#E8C96A]">SEOH · K-Beauty</span>
                  </div>
                  {video.product && (
                    <Link
                      href={`/product/${video.product.slug}`}
                      className="group/product flex items-center gap-3 border-t border-[#242424] bg-[#111111] p-3 transition-colors hover:bg-[#171717] sm:p-4"
                    >
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#2A2A2A] bg-[#1A1A1A] sm:h-14 sm:w-14">
                        {video.product.images[0]
                          ? <Image src={video.product.images[0]} alt="" fill sizes="56px" className="object-cover" unoptimized={!video.product.images[0].startsWith('/images/')} />
                          : <div className="flex h-full w-full items-center justify-center font-mono text-[8px] text-[#5A5550]">SEOH</div>}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[8px] font-bold uppercase tracking-[0.14em] text-[#7A715F]">{t('shopThisRoutine')}</p>
                        <h3 className="mt-1 truncate text-xs font-semibold text-[#F2EDE4] transition-colors group-hover/product:text-[#E8C96A] sm:text-sm">{video.product.name}</h3>
                        <p className="mt-1 font-mono text-[11px] font-bold text-[#C9A84C] sm:text-xs">{formatVideoPrice(video.product.price)} MAD</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[#5A5550] transition group-hover/product:translate-x-0.5 group-hover/product:text-[#C9A84C] rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  )}
                </article>
              ))}
            </div>

            {hasMoreVideos && (
              <div className="mt-9 flex justify-center">
                <button
                  type="button"
                  onClick={() => setVisibleVideoCount((count) => Math.min(count + VIDEOS_PER_PAGE, beautyVideos.length))}
                  className="rounded-full border border-[rgba(201,168,76,0.45)] px-6 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A84C] transition-colors hover:bg-[#C9A84C] hover:text-[#080808] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E0E0E]"
                >
                  {t('viewMoreVideos')}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* CATEGORY SPOTLIGHTS */}
      <section className="container-seoh py-16 sm:py-24">
        <div className="flex items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="section-label">{t('ritualsExclusive')}</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">{t('categorySpotlights')}</h2>
            <div className="gold-divider" />
          </div>
          <Link href="/shop" className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            {t('shopAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex sm:grid sm:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto sm:overflow-visible pb-3 sm:pb-0 -mx-5 px-5 sm:mx-0 sm:px-0 scrollbar-thin">
          {[
            { href: '/shop?category=skincare', img: '/images/media__1784282689303.jpg', tag: t('skincareTag'), title: t('skincare'), desc: t('skincareDesc') },
            { href: '/shop?category=cosmetics', img: '/images/media__1784284294783.jpg', tag: t('cosmeticsTag'), title: t('cosmetics'), desc: t('cosmeticsDesc') },
            { href: '/shop?category=gift-sets', img: '/images/giftbox-hero.jpg', tag: t('giftTag'), title: t('giftSets'), desc: t('giftDesc') },
          ].map(({ href, img, tag, title, desc }) => (
            <Link key={href} href={href} className="group relative flex-shrink-0 w-[72vw] sm:w-auto h-[380px] sm:h-[420px] rounded-2xl overflow-hidden border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.45)] cursor-pointer shadow-xl transition-[border-color] duration-300" style={{ contain: 'layout paint' }}>
              <Image src={img} alt={title} fill sizes="(max-width: 640px) 72vw, 33vw" className="object-cover will-change-transform group-hover:scale-105 transition-transform duration-500" />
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



      {/* BEST SELLERS */}
      <section className="container-seoh py-16 sm:py-24">
        <div className="flex items-end justify-between mb-8 sm:mb-12">
          <div>
            <span className="section-label">{t('featuredEyebrow')}</span>
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#F2EDE4] mt-2">{t('featuredProducts')}</h2>
            <div className="gold-divider" />
          </div>
          <Link href="/shop" className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            {t('shopAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {featuredProducts.length ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featuredProducts.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#2A2A2A] py-14 text-center text-sm text-[#9A9590]">{t('noProducts')}</div>
        )}
        <div className="flex sm:hidden justify-center mt-6">
          <Link href="/shop" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#C9A84C] hover:text-[#E8C96A] uppercase tracking-widest transition-colors">
            {t('viewAll')} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {/* CLIENT REVIEWS — uploaded and managed from the admin panel */}
      <section className="border-y border-[#1E1E1E] bg-[#0E0E0E] py-16 text-[#F2EDE4] sm:py-24">
        <div className="container-seoh">
          <div className="mb-9 text-center sm:mb-12">
            <span className="section-label">{t('reviewsEyebrow')}</span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-[#F2EDE4] sm:text-4xl">{t('reviewsTitle')}</h2>
            <div className="gold-divider mx-auto" />
          </div>
          {visibleReviews.length > 0 ? (
            <>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
                {visibleReviews.map((review) => (
                  <article key={review.id} className="review-card group overflow-hidden rounded-xl border border-[#242424] bg-[#161616] p-2 shadow-[0_12px_30px_rgba(0,0,0,0.22)] transition duration-300 hover:-translate-y-1 hover:border-[rgba(201,168,76,0.45)] hover:shadow-[0_18px_42px_rgba(0,0,0,0.36)] sm:rounded-2xl sm:p-3">
                    <div className="relative aspect-[9/16] w-full overflow-hidden rounded-lg bg-[#080808] sm:rounded-xl">
                      <Image
                        src={review.photoOrVideoUrl}
                        alt={review.quote || t('reviewAlt', { name: review.name })}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        className="object-contain"
                        unoptimized={!review.photoOrVideoUrl.startsWith('/images/')}
                      />
                    </div>
                    <div className="px-0.5 pb-1 pt-3 text-center sm:px-1 sm:pb-2 sm:pt-4">
                      <div className="mb-1.5 flex items-center justify-center gap-px sm:mb-2 sm:gap-0.5" aria-label={`${review.rating} / 5`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            aria-hidden="true"
                            className={`h-3 w-3 sm:h-3.5 sm:w-3.5 ${star <= review.rating ? 'fill-[#C9A84C] text-[#C9A84C]' : 'fill-transparent text-[#3A3A38]'}`}
                          />
                        ))}
                      </div>
                      <h3 className="text-[10px] font-semibold leading-tight text-[#E8C96A] sm:text-xs">{review.name}</h3>
                      {review.quote && (
                        <p className="mt-2 line-clamp-3 text-left text-[10px] leading-relaxed text-[#9A9590] sm:mt-3 sm:text-xs">{review.quote}</p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
              {hasMoreReviews && (
                <div className="mt-9 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setVisibleReviewCount((count) => Math.min(count + REVIEWS_PER_PAGE, testimonials.length))}
                    className="rounded-full border border-[rgba(201,168,76,0.45)] px-6 py-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#C9A84C] transition-colors hover:bg-[#C9A84C] hover:text-[#080808] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C96A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0E0E0E]"
                  >
                    {t('viewMoreReviews')}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-[#2A2A2A] bg-[#161616] px-6 py-10 text-center">
              <Star className="mx-auto h-5 w-5 text-[#C9A84C]" aria-hidden="true" />
              <p className="mt-3 text-sm text-[#9A9590]">{t('reviewsEmpty')}</p>
            </div>
          )}
        </div>
      </section>

      {/* FAQ ACCORDION */}
      <section style={{ borderTop: '1px solid var(--black-border)' }} className="py-16 sm:py-24">
        <div className="container-seoh">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <span className="section-label">{t('usefulInfo')}</span>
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
                      <span className="font-serif text-sm sm:text-base font-semibold text-[#F2EDE4]">{faqCopy(faq).question}</span>
                    </div>
                    <ChevronDown className={"h-4 w-4 text-[#C9A84C] flex-shrink-0 transition-transform duration-200" + (openFaq === i ? ' rotate-180' : '')} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 pl-11 animate-fade-in-up">
                      <div className="border-l-2 border-[rgba(201,168,76,0.35)] pl-4">
                        <p className="text-sm text-[#9A9590] font-serif leading-relaxed">{faqCopy(faq).answer}</p>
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
