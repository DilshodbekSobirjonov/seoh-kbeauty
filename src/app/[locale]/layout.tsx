import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { CartProvider } from '@/components/CartContext';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { prisma } from '@/lib/prisma';
import { DEFAULT_MAXIMUM_ORDER_AMOUNT, DEFAULT_MINIMUM_ORDER_AMOUNT } from '@/lib/order-limits';
import '../globals.css';
import type { Metadata } from 'next';
import type { SocialLinks } from '@/lib/social-links';
import RouteScrollReset from '@/components/RouteScrollReset';

export const metadata: Metadata = {
  title: { default: 'SEOH K-Beauty Morocco', template: '%s | SEOH K-Beauty' },
  description: 'Authentic Korean skincare and cosmetics delivered across Morocco with cash on delivery.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  openGraph: {
    title: 'SEOH K-Beauty Morocco',
    description: 'Authentic K-Beauty from Seoul to Morocco.',
    type: 'website',
  },
};

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!(routing.locales as readonly string[]).includes(locale)) {
    notFound();
  }

  const [messages, settings] = await Promise.all([
    getMessages(),
    prisma.siteSettings.findUnique({
      where: { id: 'default' },
      select: {
        minimumOrderAmount: true,
        maximumOrderAmount: true,
        instagramUrl: true,
        facebookUrl: true,
        tiktokUrl: true,
        youtubeUrl: true,
        whatsappUrl: true,
        announcementEn: true,
        announcementFr: true,
        announcementAr: true,
      },
    }),
  ]);

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <body className="bg-[#050505] text-white antialiased min-h-screen flex flex-col font-sans selection:bg-[#cca43b] selection:text-black">
        <NextIntlClientProvider messages={messages}>
          <CartProvider orderLimits={{
            minimumOrderAmount: Number(settings?.minimumOrderAmount ?? DEFAULT_MINIMUM_ORDER_AMOUNT),
            maximumOrderAmount: Number(settings?.maximumOrderAmount ?? DEFAULT_MAXIMUM_ORDER_AMOUNT),
          }}>
            <RouteScrollReset />
            <Header announcement={
              locale === 'ar'
                ? settings?.announcementAr
                : locale === 'fr'
                  ? settings?.announcementFr
                  : settings?.announcementEn
            } />
            
            <main className="flex-grow">
              {children}
            </main>
            
            <Footer socialLinks={{
              instagramUrl: settings?.instagramUrl ?? null,
              facebookUrl: settings?.facebookUrl ?? null,
              tiktokUrl: settings?.tiktokUrl ?? null,
              youtubeUrl: settings?.youtubeUrl ?? null,
              whatsappUrl: settings?.whatsappUrl ?? null,
            } satisfies SocialLinks} />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
