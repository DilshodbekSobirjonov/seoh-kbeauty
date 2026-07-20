import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../src/app/api/admin/logout/route';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

test('logout clears the root session cookie and redirects to a public relative path', async () => {
  const request = new Request(`${siteUrl}/api/admin/logout`, {
    method: 'POST',
    headers: { origin: new URL(siteUrl).origin },
  });
  const response = await POST(request);
  const cookie = response.headers.get('set-cookie') || '';

  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/admin/login');
  assert.match(response.headers.get('cache-control') || '', /no-store/);
  assert.match(cookie, /seoh_admin_session=/);
  assert.match(cookie, /Path=\//i);
  assert.match(cookie, /Max-Age=0/i);
});

test('logout rejects requests without valid Origin', async () => {
  const request = new Request(`${siteUrl}/api/admin/logout`, {
    method: 'POST',
    headers: { origin: 'https://evil.com' },
  });
  const response = await POST(request);
  assert.equal(response.status, 403);
});
