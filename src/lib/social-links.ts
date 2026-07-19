import { z } from 'zod';

const SOCIAL_HOSTS = {
  instagramUrl: ['instagram.com'],
  facebookUrl: ['facebook.com', 'fb.com'],
  tiktokUrl: ['tiktok.com'],
  youtubeUrl: ['youtube.com', 'youtu.be'],
  whatsappUrl: ['wa.me', 'whatsapp.com'],
} as const;

export type SocialLinkKey = keyof typeof SOCIAL_HOSTS;
export type SocialLinks = Record<SocialLinkKey, string | null>;

function belongsToPlatform(hostname: string, allowedHosts: readonly string[]) {
  const normalizedHostname = hostname.toLowerCase();
  return allowedHosts.some((host) => normalizedHostname === host || normalizedHostname.endsWith(`.${host}`));
}

function optionalPlatformUrl(label: string, allowedHosts: readonly string[]) {
  return z.string()
    .trim()
    .max(2048, `${label} link is too long.`)
    .transform((value) => value || null)
    .superRefine((value, context) => {
      if (value === null) return;

      try {
        const url = new URL(value);
        if (url.protocol !== 'https:' || url.username || url.password || !belongsToPlatform(url.hostname, allowedHosts)) {
          context.addIssue({ code: 'custom', message: `Enter a valid ${label} HTTPS link.` });
        }
      } catch {
        context.addIssue({ code: 'custom', message: `Enter a valid ${label} HTTPS link.` });
      }
    })
    .transform((value) => value === null ? null : new URL(value).toString());
}

export const socialLinksSchema = z.object({
  instagramUrl: optionalPlatformUrl('Instagram', SOCIAL_HOSTS.instagramUrl),
  facebookUrl: optionalPlatformUrl('Facebook', SOCIAL_HOSTS.facebookUrl),
  tiktokUrl: optionalPlatformUrl('TikTok', SOCIAL_HOSTS.tiktokUrl),
  youtubeUrl: optionalPlatformUrl('YouTube', SOCIAL_HOSTS.youtubeUrl),
  whatsappUrl: optionalPlatformUrl('WhatsApp', SOCIAL_HOSTS.whatsappUrl),
});
