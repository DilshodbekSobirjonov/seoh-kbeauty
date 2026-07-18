import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const port = Number(process.env.SMOKE_PORT || 3100);
const externalOrigin = process.env.SMOKE_BASE_URL?.replace(/\/$/, '');
const origin = externalOrigin || `http://127.0.0.1:${port}`;
const nextBin = fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url));
const server = externalOrigin ? null : spawn(
  process.execPath,
  [nextBin, 'start', '--hostname', '127.0.0.1', '--port', String(port)],
  {
    cwd: fileURLToPath(new URL('..', import.meta.url)),
    env: { ...process.env, NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  },
);

let output = '';
server?.stdout.on('data', (chunk) => { output += chunk; });
server?.stderr.on('data', (chunk) => { output += chunk; });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(path, init) {
  return fetch(`${origin}${path}`, { redirect: 'manual', signal: AbortSignal.timeout(10_000), ...init });
}

async function waitForServer() {
  if (!server) return;
  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (server.exitCode !== null) throw new Error(`Production server exited early.\n${output}`);
    try {
      const response = await request('/en');
      if (response.status === 200) return;
    } catch {
      // The server is still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Production server did not become ready.\n${output}`);
}

async function expectStatus(path, expected, init) {
  const response = await request(path, init);
  assert(response.status === expected, `${init?.method || 'GET'} ${path}: expected ${expected}, received ${response.status}`);
  console.log(`PASS ${init?.method || 'GET'} ${path} -> ${response.status}`);
  return response;
}

try {
  await waitForServer();

  for (const locale of ['fr', 'en', 'ar']) {
    for (const path of ['', '/shop', '/cart', '/checkout', '/contact', '/marques']) {
      await expectStatus(`/${locale}${path}`, 200);
    }
  }

  const home = await expectStatus('/en', 200);
  assert(home.headers.get('content-security-policy'), 'Content-Security-Policy header is missing.');
  assert(home.headers.get('strict-transport-security'), 'Strict-Transport-Security header is missing.');
  assert(home.headers.get('x-content-type-options') === 'nosniff', 'X-Content-Type-Options header is missing.');

  const shop = await expectStatus('/en/shop', 200);
  const shopHtml = await shop.text();
  const productPath = shopHtml.match(/href="(\/en\/product\/[^"]+)"/)?.[1];
  if (productPath) await expectStatus(productPath, 200);

  for (const path of ['/admin', '/admin/products', '/admin/testimonials', '/admin/videos', '/admin/settings']) {
    const response = await expectStatus(path, 307);
    assert(response.headers.get('location')?.startsWith('/admin/login'), `${path} did not redirect to admin login.`);
  }

  await expectStatus('/definitely-not-a-real-page', 404);
  if (!externalOrigin || process.env.SMOKE_MUTATIONS === '1') {
    await expectStatus('/api/checkout', 415, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}' });
    await expectStatus('/api/checkout', 400, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' });
    await expectStatus('/api/checkout', 400, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    await expectStatus('/api/admin/media/presign', 401, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    await expectStatus('/api/admin/media/complete', 401, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
  }

  const health = await expectStatus('/api/health', 200);
  const healthBody = await health.json();
  assert(healthBody.status === 'ok', 'Health endpoint did not report ok.');

  console.log('Production smoke test passed.');
} finally {
  if (server?.exitCode === null) server.kill();
}
