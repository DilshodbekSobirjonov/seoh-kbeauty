'use client';

import { useTranslations } from 'next-intl';
import { Mail, Phone, MapPin, Sparkles, MessageCircle } from 'lucide-react';
import { Link } from '@/i18n/routing';
import type { SocialLinks } from '@/lib/social-links';

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
);
const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
);
const TikTokIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.31 6.31 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.75a4.85 4.85 0 0 1-1.01-.06z"/></svg>
);
const WhatsAppIcon = () => <MessageCircle className="h-4 w-4" />;
const YouTubeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M2.5 7.2A3 3 0 0 1 5 4.8C7 4.5 9.3 4.4 12 4.4s5 .1 7 .4a3 3 0 0 1 2.5 2.4c.3 1.4.5 3 .5 4.8s-.2 3.4-.5 4.8a3 3 0 0 1-2.5 2.4c-2 .3-4.3.4-7 .4s-5-.1-7-.4a3 3 0 0 1-2.5-2.4C2.2 15.4 2 13.8 2 12s.2-3.4.5-4.8Z" />
    <path d="m10 9 5 3-5 3Z" />
  </svg>
);

export default function Footer({ socialLinks }: { socialLinks: SocialLinks }) {
  const t = useTranslations('Index');

  const navLinks = [
    { href: '/', label: t('home') },
    { href: '/shop', label: t('shopAll') },
    { href: '/shop?category=skincare', label: t('skincare') },
    { href: '/shop?category=cosmetics', label: t('cosmetics') },
  ];

  const socials = [
    { href: socialLinks.instagramUrl, icon: <InstagramIcon />, label: 'Instagram' },
    { href: socialLinks.facebookUrl, icon: <FacebookIcon />, label: 'Facebook' },
    { href: socialLinks.tiktokUrl, icon: <TikTokIcon />, label: 'TikTok' },
    { href: socialLinks.youtubeUrl, icon: <YouTubeIcon />, label: 'YouTube' },
    { href: socialLinks.whatsappUrl, icon: <WhatsAppIcon />, label: 'WhatsApp' },
  ].filter((social): social is typeof social & { href: string } => social.href !== null);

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
                <p className="text-[9px] font-mono tracking-widest uppercase text-[#5A5550]">{t('seoulMorocco')}</p>
              </div>
            </div>

            <p className="text-sm text-[#5A5550] font-serif leading-relaxed italic">
              &ldquo;{t('footerTagline')}&rdquo;
            </p>
            <p className="text-xs text-[#3A3A38] leading-relaxed">
              {t('footerDescription')}
            </p>

            {/* Social icons */}
            {socials.length > 0 && <div className="flex flex-wrap gap-2.5 pt-1" aria-label="Social media links">
              {socials.map(({ href, icon, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-[#161616] border border-[#1E1E1E] hover:border-[rgba(201,168,76,0.4)] hover:bg-[rgba(201,168,76,0.08)] hover:text-[#C9A84C] transition-all text-[#5A5550] flex items-center justify-center"
                >
                  {icon}
                </a>
              ))}
            </div>}
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-serif text-xs font-bold tracking-[0.18em] text-[#C9A84C] uppercase mb-5 flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              {t('footerNavigation')}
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
              {t('footerContact')}
            </h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-[#C9A84C] mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-[#F2EDE4] font-medium">{t('logisticsOffices')}</p>
                  <p className="text-xs text-[#5A5550] mt-0.5">{t('casablancaMorocco')}</p>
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
                  <p className="text-xs text-[#5A5550] mt-0.5">{t('supportMorocco')}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-[#1E1E1E]">
                <p className="text-[10px] text-[#3A3A38] italic">{t('foundersLabel')}: Bououmi Hajar &amp; Rifad Oussama</p>
              </div>
            </div>
          </div>

          <div className="sm:col-span-2 lg:col-span-1">
            <h4 className="font-serif text-xs font-bold tracking-[0.18em] text-[#C9A84C] uppercase mb-5">
              SEOH K-Beauty
            </h4>
            <p className="text-xs text-[#5A5550] leading-relaxed">
              {t('footerShopDescription')}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href="/shop" className="inline-flex items-center rounded-xl bg-[#C9A84C] px-4 py-2.5 text-xs font-bold text-black transition hover:bg-[#E8C96A]">
                {t('shopAll')}
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-6 border-t border-[#1E1E1E] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#3A3A38]">
          <p>&copy; {new Date().getFullYear()} SEOH K-Beauty Morocco. {t('rightsReserved')}</p>
          <p className="font-mono text-[10px]">{t('seoulCasablanca')}</p>
        </div>
      </div>
    </footer>
  );
}
