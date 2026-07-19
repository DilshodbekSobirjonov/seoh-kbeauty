import assert from 'node:assert/strict';
import test from 'node:test';
import { POST } from '../src/app/api/admin/logout/route';

test('logout clears the root session cookie and redirects to a public relative path', async () => {
  const response = await POST();
  const cookie = response.headers.get('set-cookie') || '';

  assert.equal(response.status, 303);
  assert.equal(response.headers.get('location'), '/admin/login');
  assert.match(response.headers.get('cache-control') || '', /no-store/);
  assert.match(cookie, /seoh_admin_session=/);
  assert.match(cookie, /Path=\//i);
  assert.match(cookie, /Max-Age=0/i);
});
