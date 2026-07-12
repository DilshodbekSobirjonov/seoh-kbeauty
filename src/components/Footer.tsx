'use client';

import { useTranslations } from 'next-intl';
import { Mail, Phone, MapPin, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@/i18n/routing';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);

export default function Footer() {
  const t = useTranslations('Index');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setEmail('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <footer className="bg-black text-[#fdfbf7] border-t border-[#cca43b]/30">
      
      {/* Decorative Border Motif */}
      <div className="h-1 bg-gradient-to-r from-transparent via-[#cca43b]/40 to-transparent" />

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          
          {/* Brand Presentation & Slogan */}
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 border border-[#cca43b] rounded-full flex items-center justify-center font-serif text-lg font-bold text-[#cca43b]">
                S
              </div>
              <div>
                <h4 className="font-serif text-base font-bold tracking-widest text-[#cca43b]">SEOH K-Beauty</h4>
                <p className="text-[9px] font-mono tracking-widest uppercase text-gray-500">Seoul to Morocco</p>
              </div>
            </div>
            
            <p className="text-sm text-gray-400 font-serif leading-relaxed italic">
              "Connecting Seoul with Morocco through Authentic Beauty."
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              Une passerelle d'authenticité et d'élégance amenant les plus prestigieuses innovations cosmétiques de la Corée du Sud directement au Maroc.
            </p>
            
            <div className="flex space-x-4 pt-2">
              <a 
                href="https://instagram.com/seoh.kbeauty" 
                target="_blank" 
                rel="noreferrer" 
                className="p-2 bg-neutral-900 rounded-full border border-neutral-800 hover:border-[#cca43b] hover:text-[#cca43b] transition-all text-gray-400"
              >
                <InstagramIcon />
              </a>
              <a 
                href="https://facebook.com/seoh.kbeauty" 
                target="_blank" 
                rel="noreferrer" 
                className="p-2 bg-neutral-900 rounded-full border border-neutral-800 hover:border-[#cca43b] hover:text-[#cca43b] transition-all text-gray-400"
              >
                <FacebookIcon />
              </a>
              <a 
                href="https://tiktok.com/@seoh.kbeauty" 
                target="_blank" 
                rel="noreferrer" 
                className="p-2 bg-neutral-900 rounded-full border border-neutral-800 hover:border-[#cca43b] hover:text-[#cca43b] transition-all text-gray-400 font-bold text-xs"
              >
                TikTok
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-widest text-[#cca43b] uppercase mb-6 flex items-center space-x-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Navigation</span>
            </h4>
            <ul className="space-y-4 text-sm text-gray-400">
              <li>
                <Link href="/" className="hover:text-[#e5c56c] transition-colors cursor-pointer">
                  {t('home')}
                </Link>
              </li>
              <li>
                <Link href="/shop" className="hover:text-[#e5c56c] transition-colors cursor-pointer">
                  {t('shopAll')}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=skincare" className="hover:text-[#e5c56c] transition-colors cursor-pointer">
                  {t('skincare')}
                </Link>
              </li>
              <li>
                <Link href="/shop?category=cosmetics" className="hover:text-[#e5c56c] transition-colors cursor-pointer">
                  {t('cosmetics')}
                </Link>
              </li>
              <li>
                <Link href="/story" className="hover:text-[#e5c56c] transition-colors cursor-pointer">
                  {t('ourStory')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Details (Cofounders Casablanca base) */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-widest text-[#cca43b] uppercase mb-6">
              Contact & Support
            </h4>
            
            <div className="space-y-4 text-sm text-gray-400">
              <div className="flex items-start space-x-3">
                <MapPin className="h-4 w-4 text-[#cca43b] mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">Bureaux Logistiques</p>
                  <p className="text-xs text-gray-500">Casablanca, Maroc</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <Phone className="h-4 w-4 text-[#cca43b] mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">+82 10 4684 9131</p>
                  <p className="text-xs text-gray-500">Cofondateur Rifad Oussama (Séoul)</p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <Mail className="h-4 w-4 text-[#cca43b] mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white font-medium">contact@seohkbeauty.com</p>
                  <p className="text-xs text-gray-500">Support Clientèle Maroc</p>
                </div>
              </div>

              <div className="pt-3 border-t border-neutral-900">
                <p className="text-[11px] text-gray-500 italic">
                  Fondateurs : Bououmi Hajar & Rifad Oussama
                </p>
              </div>
            </div>
          </div>

          {/* Luxury Newsletter Form */}
          <div>
            <h4 className="font-serif text-sm font-semibold tracking-widest text-[#cca43b] uppercase mb-6">
              Newsletter
            </h4>
            <p className="text-xs text-gray-400 mb-4 leading-relaxed">
              Inscrivez-vous pour recevoir des offres exclusives et être informée de nos arrivages mensuels de Séoul en avant-première.
            </p>
            
            <form onSubmit={handleSubscribe} className="space-y-3">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="votre.email@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0a0a0a] border border-[#cca43b]/40 rounded-full py-2.5 pl-4 pr-10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-[#cca43b] focus:ring-1 focus:ring-[#cca43b] transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1 top-1 bg-gradient-to-br from-[#cca43b] to-[#e5c56c] text-black p-1.5 rounded-full hover:brightness-110 transition-all cursor-pointer"
                  aria-label="Subscribe"
                >
                  <Send className="h-3 w-3" />
                </button>
              </div>
              
              {subscribed && (
                <p className="text-xs text-[#e5c56c] animate-pulse">
                  ✓ Merci ! Vous êtes désormais abonnée à notre newsletter.
                </p>
              )}
            </form>
          </div>

        </div>

        {/* Co-founder & Credits Copyright */}
        <div className="mt-16 pt-8 border-t border-neutral-900 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} SEOH K-Beauty Morocco. Tous droits réservés.</p>
          <p className="font-mono text-[10px]">
            Conçu avec passion de Séoul à Casablanca pour Hajar & Oussama.
          </p>
        </div>
      </div>
    </footer>
  );
}
