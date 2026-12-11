import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const BLOCKED_FILES = new Set([
  'server.js',
  'server.test.js',
  'package.json',
  'package-lock.json',
  'metadata.json',
]);

export function getMimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  return MIME_TYPES[ext] || 'application/octet-stream';
}

export function resolveStaticPath(rootDir, requestUrl = '/') {
  const rawPath = String(requestUrl).split('?')[0].split('#')[0];
  let decodedRawPath = rawPath;
  try {
    decodedRawPath = decodeURIComponent(rawPath);
  } catch {
    return null;
  }

  if (
    decodedRawPath.includes('\0') ||
    decodedRawPath.includes('\\') ||
    decodedRawPath
      .split('/')
      .filter(Boolean)
      .some((segment) => segment === '..' || segment === '.' || segment.startsWith('.'))
  ) {
    return null;
  }

  let pathname = '/';
  try {
    const parsed = new URL(requestUrl, 'http://localhost');
    pathname = decodeURIComponent(parsed.pathname);
  } catch {
    return null;
  }

  const normalized = pathname === '/' ? '/index.html' : pathname;
  const relativePath = normalized.replace(/^\/+/, '');
  const segments = relativePath.split('/').filter(Boolean);

  if (segments.some((segment) => segment === '..' || segment.startsWith('.'))) {
    return null;
  }

  if (segments.length === 1 && BLOCKED_FILES.has(segments[0])) {
    return null;
  }

  const resolvedRoot = path.resolve(rootDir);
  const candidate = path.resolve(resolvedRoot, relativePath);

  if (candidate !== resolvedRoot && !candidate.startsWith(`${resolvedRoot}${path.sep}`)) {
    return null;
  }

  return {
    pathname,
    filePath: candidate,
  };
}

export function createAppServer(rootDir = path.dirname(fileURLToPath(import.meta.url))) {
  return http.createServer(async (req, res) => {
    const method = (req.method || 'GET').toUpperCase();
    if (method !== 'GET' && method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Method Not Allowed');
      return;
    }

    const resolved = resolveStaticPath(rootDir, req.url || '/');
    if (!resolved) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    if (resolved.pathname === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      if (method === 'HEAD') {
        res.end();
        return;
      }
      res.end(JSON.stringify({ ok: true }));
      return;
    }

    let targetPath = resolved.filePath;
    try {
      let fileStat = await stat(targetPath);
      if (fileStat.isDirectory()) {
        targetPath = path.join(targetPath, 'index.html');
        fileStat = await stat(targetPath);
      }

      const content = await readFile(targetPath);
      res.writeHead(200, {
        'Content-Type': getMimeType(targetPath),
        'Content-Length': String(content.byteLength),
        'Cache-Control': 'no-cache',
        'X-Content-Type-Options': 'nosniff',
      });
      if (method === 'HEAD') {
        res.end();
        return;
      }
      res.end(content);
    } catch (error) {
      if (resolved.pathname === '/favicon.ico' && error?.code === 'ENOENT') {
        res.writeHead(204);
        res.end();
        return;
      }
      const status = error?.code === 'ENOENT' ? 404 : 500;
      res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end(status === 404 ? 'Not Found' : 'Internal Server Error');
    }
  });
}

const isEntrypoint =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isEntrypoint) {
  const port = Number(process.env.PORT) || 3000;
  const host = '0.0.0.0';
  const server = createAppServer();
  server.listen(port, host, () => {
    console.log(`Server listening on http://${host}:${port}`);
  });
}
