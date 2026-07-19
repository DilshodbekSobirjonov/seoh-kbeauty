import assert from 'node:assert/strict';
import test from 'node:test';
import { announcementSchema } from '../src/lib/announcement';

const validAnnouncements = {
  announcementEn: 'Free shipping across Morocco',
  announcementFr: 'Livraison gratuite partout au Maroc',
  announcementAr: 'شحن مجاني في جميع أنحاء المغرب',
};

test('accepts localized announcement text', () => {
  assert.equal(announcementSchema.safeParse(validAnnouncements).success, true);
});

test('rejects empty announcement text', () => {
  assert.equal(announcementSchema.safeParse({ ...validAnnouncements, announcementEn: '   ' }).success, false);
});

test('rejects announcements longer than 180 characters', () => {
  assert.equal(announcementSchema.safeParse({ ...validAnnouncements, announcementFr: 'a'.repeat(181) }).success, false);
});
