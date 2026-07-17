'use client';

import { useTranslations } from 'next-intl';
import { Mail, Phone, MapPin, Send, Sparkles, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { Link } from '@/i18n/routing';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);
const TikTokIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.31 6.31 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/></svg>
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

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/shop', label: t('shopAll') },
    { href: '/shop?category=skincare', label: t('skincare') },
    { href: '/shop?category=cosmetics', label: t('cosmetics') },
    { href: '/story', label: t('ourStory') },
  ];

  const socials = [
    { href: 'https://instagram.com/seoh.kbeauty', icon: <InstagramIcon />, label: 'Instagram' },
    { href: 'https://facebook.com/seoh.kbeauty', icon: <FacebookIcon />, label: 'Facebook' },
    { href: 'https://tiktok.com/@seoh.kbeauty', icon: <TikTokIcon />, label: 'TikTok' },
  ];

  return (
    <footer style={{ background: '#080808', borderTop: '1px solid rgba(201,168,76,0.18)' }}>
      {/* Gold accent line */}
      <div className="h-px bg-gradient-to-r from-transparent via-[rgba(201,168,76,0.4)] to-transparent" />

      {/* Main Content */}
      <div className="container-seoh py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 sm:gap-12">

          {/* Brand */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 border border-[rgba(201,168,76,0.45)] rounded-full flex items-center justify-center font-serif text-base font-bold text-[#C9A84C]">
                S
              </div>
              <div>
                <h4 className="font-serif text-sm font-bold tracking-widest text-[#C9A84C]">SEOH K-Beauty</h4>
                <p className="text-[9px] font-mono tracking-widest uppercase text-[#5A5550]">Seoul to Morocco</p>
              </div>
            </div>

            <p className="text-sm text-[#5A5550] font-serif leading-relaxed italic">
              &ldquo;Connecting Seoul with Morocco through Authentic Beauty.&rdquo;
            </p>
            <p className="text-xs text-[#3A3A38] leading-relaxed">
              Une passerelle d&apos;authenticite amenant les plus prestigieuses innovations cosmetiques de Coree au Maroc.
            </p>

            {/* Social icons */}
            <div className="flex gap-2.5 pt-1">
              {socials.map(({ href, icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-[#161616] border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.4)] hover:bg-[rgba(201,168,76,0.08)] hover:text-[#C9A84C] transition-all text-[#5A5550] flex items-center justify-center"
                >
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-serif text-xs font-bold tracking-[0.18em] text-[#C9A84C] uppercase mb-5 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              Navigation
            </h4>
            <ul className="space-y-3">
              {navLinks.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="text-sm text-[#5A5550] hover:text-[#E8C96A] transition-colors flex items-center gap-1.5 group"
                  >
                    <span className="w-0 group-hover:w-3 h-px bg-[#C9A84C] transition-all duration-200 overflow-hidden" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-serif text-xs font-bold tracking-[0.18em] text-[#C9A84C] uppercase mb-5">
              Contact &amp; Support
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C9A84C] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-[#F2EDE4] font-medium">Bureaux Logistiques</p>
                  <p className="text-xs text-[#5A5550] mt-0.5">Casablanca, Maroc</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-4 w-4 text-[#C9A84C] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-[#F2EDE4] font-medium">+82 10 4684 9131</p>
                  <p className="text-xs text-[#5A5550] mt-0.5">Rifad Oussama (Seoul)</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-[#C9A84C] mt-0.5 flex-shrink-0" />
                <div>
                  <a href="mailto:contact@seohkbeauty.com" className="text-sm text-[#F2EDE4] font-medium hover:text-[#C9A84C] transition-colors">
                    contact@seohkbeauty.com
                  </a>
                  <p className="text-xs text-[#5A5550] mt-0.5">Support Client Maroc</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#1E1E1E]">
                <p className="text-[10px] text-[#3A3A38] italic">Fondateurs: Bououmi Hajar &amp; Rifad Oussama</p>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-serif text-xs font-bold tracking-[0.18em] text-[#C9A84C] uppercase mb-5">
              Newsletter
            </h4>
            <p className="text-xs text-[#5A5550] mb-4 leading-relaxed">
              Offres exclusives et arrivages mensuels de Seoul en avant-premiere.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2.5">
              <div className="relative">
                <input
                  type="email"
                  required
                  placeholder="votre@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#161616] border border-[#1E1E1E] focus:border-[rgba(201,168,76,0.5)] focus:ring-1 focus:ring-[rgba(201,168,76,0.2)] rounded-xl py-3 pl-4 pr-12 text-xs text-[#F2EDE4] placeholder-[#3A3A38] outline-none transition-all"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1.5 bg-gradient-to-br from-[#C9A84C] to-[#E8C96A] text-black p-2 rounded-lg hover:brightness-110 transition-all cursor-pointer"
                  aria-label="Subscribe"
                >
                  <Send className="h-3 w-3" />
                </button>
              </div>
              {subscribed && (
                <p className="text-xs text-[#E8C96A] animate-pulse-gold flex items-center gap-1.5">
                  <span>✓</span> Merci ! Vous etes abonnee.
                </p>
              )}
            </form>

            <div className="mt-5 pt-5 border-t border-[#1E1E1E]">
              <a
                href="https://seohbeauty.ma"
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 text-[10px] font-mono text-[#5A5550] hover:text-[#C9A84C] transition-colors"
              >
                <ExternalLink className="h-3 w-3" />
                seohbeauty.ma
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-[#1E1E1E] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#3A3A38]">
          <p>&copy; {new Date().getFullYear()} SEOH K-Beauty Morocco. Tous droits reserves.</p>
          <p className="font-mono text-[10px]">De Seoul a Casablanca &mdash; Hajar &amp; Oussama</p>
        </div>
      </div>
    </footer>
  );
}