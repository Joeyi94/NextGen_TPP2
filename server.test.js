import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createAppServer, getMimeType, resolveStaticPath } from './server.js';

const rootDir = path.dirname(fileURLToPath(import.meta.url));

test('getMimeType resolves expected web asset types', () => {
  assert.equal(getMimeType('index.html'), 'text/html; charset=utf-8');
  assert.equal(getMimeType('styles.css'), 'text/css; charset=utf-8');
  assert.equal(getMimeType('app.js'), 'application/javascript; charset=utf-8');
  assert.equal(getMimeType('asset.unknown'), 'application/octet-stream');
});

test('resolveStaticPath maps root and valid assets while blocking traversal and server internals', () => {
  assert.equal(resolveStaticPath(rootDir, '/')?.filePath, path.join(rootDir, 'index.html'));
  assert.equal(
    resolveStaticPath(rootDir, '/styles.css?v=1')?.filePath,
    path.join(rootDir, 'styles.css'),
  );
  assert.equal(resolveStaticPath(rootDir, '/app.js')?.filePath, path.join(rootDir, 'app.js'));
  assert.equal(resolveStaticPath(rootDir, '/../etc/passwd'), null);
  assert.equal(resolveStaticPath(rootDir, '/%2e%2e/secret'), null);
  assert.equal(resolveStaticPath(rootDir, '/.env.example'), null);
  assert.equal(resolveStaticPath(rootDir, '/server.js'), null);
  assert.equal(resolveStaticPath(rootDir, '/package.json'), null);
});

test('HTTP server serves index.html, styles.css, app.js, and handles missing/disallowed routes', async () => {
  const server = createAppServer(rootDir);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  try {
    const homeRes = await fetch(`${baseUrl}/`);
    assert.equal(homeRes.status, 200);
    assert.match(homeRes.headers.get('content-type') || '', /^text\/html/);
    const homeText = await homeRes.text();
    assert.match(homeText, /TPP Academy/);
    assert.match(homeText, /class="hero-metrics"/);
    assert.match(homeText, /id="why-tpp"/);
    assert.match(homeText, /10 năm phát triển giáo dục/);
    assert.equal((homeText.match(/class="cap-num"/g) || []).length, 4);
    assert.equal((homeText.match(/class="cap-icon"/g) || []).length, 0);
    assert.doesNotMatch(homeText, /class="hero-intro"/);
    assert.doesNotMatch(homeText, /class="stats"/);

    const cssRes = await fetch(`${baseUrl}/styles.css`);
    assert.equal(cssRes.status, 200);
    assert.match(cssRes.headers.get('content-type') || '', /^text\/css/);

    const jsRes = await fetch(`${baseUrl}/app.js`);
    assert.equal(jsRes.status, 200);
    assert.match(jsRes.headers.get('content-type') || '', /^application\/javascript/);

    const faviconRes = await fetch(`${baseUrl}/favicon.ico`);
    assert.ok([200, 204].includes(faviconRes.status));

    const missingRes = await fetch(`${baseUrl}/does-not-exist.html`);
    assert.equal(missingRes.status, 404);

    const blockedRes = await fetch(`${baseUrl}/server.js`);
    assert.equal(blockedRes.status, 404);

    const postRes = await fetch(`${baseUrl}/`, { method: 'POST' });
    assert.equal(postRes.status, 405);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
