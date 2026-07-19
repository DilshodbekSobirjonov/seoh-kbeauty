import assert from 'node:assert/strict';
import test from 'node:test';
import { socialLinksSchema } from '../src/lib/social-links';

const emptyLinks = {
  instagramUrl: '',
  facebookUrl: '',
  tiktokUrl: '',
  youtubeUrl: '',
  whatsappUrl: '',
};

test('accepts platform links and normalizes blank links to null', () => {
  const result = socialLinksSchema.parse({
    ...emptyLinks,
    instagramUrl: 'https://www.instagram.com/seoh.kbeauty',
    whatsappUrl: 'https://wa.me/212600000000',
  });

  assert.equal(result.instagramUrl, 'https://www.instagram.com/seoh.kbeauty');
  assert.equal(result.whatsappUrl, 'https://wa.me/212600000000');
  assert.equal(result.facebookUrl, null);
});

test('rejects insecure social links', () => {
  assert.equal(socialLinksSchema.safeParse({ ...emptyLinks, facebookUrl: 'http://facebook.com/seoh' }).success, false);
});

test('rejects links for the wrong platform or deceptive hostnames', () => {
  for (const instagramUrl of ['https://example.com/seoh', 'https://instagram.com.example.com/seoh']) {
    assert.equal(socialLinksSchema.safeParse({ ...emptyLinks, instagramUrl }).success, false, instagramUrl);
  }
});

test('accepts supported mobile and short social domains', () => {
  assert.equal(socialLinksSchema.safeParse({
    ...emptyLinks,
    facebookUrl: 'https://m.facebook.com/seoh',
    youtubeUrl: 'https://youtu.be/example',
  }).success, true);
});
