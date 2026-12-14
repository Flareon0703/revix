/**
 * Zero-dependency static server for local development.
 * Usage: bun run dev  ->  http://127.0.0.1:8123
 */
import { fileURLToPath } from 'node:url';
import { join, normalize, sep } from 'node:path';

const ROOT = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const PORT = Number(process.env.REVIX_PORT ?? 8123);

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

const server = Bun.serve({
  hostname: '127.0.0.1',
  port: PORT,
  async fetch(request) {
    const url = new URL(request.url);
    let pathname = decodeURIComponent(url.pathname);
    if (pathname.endsWith('/')) pathname += 'index.html';

    const filePath = normalize(join(ROOT, pathname));
    if (filePath !== ROOT && !filePath.startsWith(ROOT + sep)) {
      return new Response('Forbidden', { status: 403 });
    }

    const file = Bun.file(filePath);
    if (!(await file.exists())) {
      return new Response(`Not found: ${pathname}`, { status: 404 });
    }

    const ext = filePath.slice(filePath.lastIndexOf('.'));
    return new Response(file, {
      headers: {
        'Cache-Control': 'no-store',
        'Content-Type': TYPES[ext] ?? 'application/octet-stream',
      },
    });
  },
});

console.log(`REVIX -> http://127.0.0.1:${server.port}`);
