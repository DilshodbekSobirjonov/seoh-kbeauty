import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/routing';
import { CartProvider } from '@/components/CartContext';
import '../globals.css';

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as any)) {
    notFound();
  }

  const messages = await getMessages();

  return (
    <html lang={locale}>
      <body className="bg-background text-foreground antialiased min-h-screen flex flex-col">
        <NextIntlClientProvider messages={messages}>
          <CartProvider>
            <header className="py-6 px-8 border-b border-[#0D0D0D]/10">
               <div className="max-w-7xl mx-auto flex justify-between items-center">
                  <a href={`/${locale}`} className="text-2xl font-serif text-gold">SEOH K-Beauty</a>
                  <nav className="space-x-8 text-sm uppercase tracking-widest font-medium">
                     <a href={`/${locale}`} className="hover:text-gold transition-colors">Home</a>
                     <a href={`/${locale}/shop`} className="hover:text-gold transition-colors">Shop All</a>
                     <a href={`/${locale}/cart`} className="hover:text-gold transition-colors">Cart</a>
                  </nav>
               </div>
            </header>
            
            <main className="flex-grow">
              {children}
            </main>
            
            <footer className="bg-brand-black text-cream py-16 px-8">
               <div className="max-w-7xl mx-auto text-center">
                  <h3 className="font-serif text-2xl text-gold mb-4">SEOH K-Beauty</h3>
                  <p className="text-sm opacity-70 mb-8">Connecting Seoul with Morocco</p>
                  <div className="text-xs uppercase tracking-widest opacity-50">
                    &copy; {new Date().getFullYear()} SEOH K-Beauty. All rights reserved.
                  </div>
               </div>
            </footer>
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
