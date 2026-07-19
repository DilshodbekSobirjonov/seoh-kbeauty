import { z } from 'zod';

export const DEFAULT_ANNOUNCEMENTS = {
  en: 'Free shipping across Morocco on orders over 500 MAD · Cash on Delivery available',
  fr: 'Livraison gratuite partout au Maroc dès 500 MAD · Paiement à la livraison',
  ar: 'شحن مجاني في جميع أنحاء المغرب للطلبات فوق 500 درهم · الدفع عند الاستلام',
} as const;

const announcementText = z.string()
  .trim()
  .min(1, 'Announcement text cannot be empty.')
  .max(180, 'Announcement text must be 180 characters or less.');

export const announcementSchema = z.object({
  announcementEn: announcementText,
  announcementFr: announcementText,
  announcementAr: announcementText,
});

export type AnnouncementSettings = z.infer<typeof announcementSchema>;
