/* StylePoint local dev server: serves the static site and Vercel-style /api routes.
   Run with: node server.js
   Requires SUPABASE_SERVICE_ROLE_KEY in .env for unlimited admin signups. */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

function loadEnvFile(file) {
  try {
    const text = fs.readFileSync(file, 'utf8');
    for (const rawLine of text.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const index = line.indexOf('=');
      if (index < 1) continue;
      const key = line.slice(0, index).trim();
      let value = line.slice(index + 1).trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      if (key && !(key in process.env)) process.env[key] = value;
    }
  } catch (err) {}
}

loadEnvFile(path.join(ROOT, '.env'));

const PORT = Number(process.env.PORT) || 5500;
const HOST = process.env.HOST || '127.0.0.1';
const HAS_ADMIN_REGISTER = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf'
};

function readBody(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', () => resolve(Buffer.alloc(0)));
  });
}

function decorateResponse(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (body) => {
    if (!res.headersSent) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
    return res;
  };
  res.send = (body) => {
    if (body === undefined || body === null) {
      res.end();
      return res;
    }
    if (Buffer.isBuffer(body) || typeof body === 'string') {
      res.end(body);
      return res;
    }
    if (!res.getHeader('Content-Type')) res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify(body));
    return res;
  };
  res.redirect = (statusOrUrl, maybeUrl) => {
    const status = typeof statusOrUrl === 'number' ? statusOrUrl : 302;
    const target = typeof statusOrUrl === 'number' ? maybeUrl : statusOrUrl;
    res.statusCode = status;
    res.setHeader('Location', target);
    res.end();
    return res;
  };
}

function resolveStatic(pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch (err) {
    return null;
  }
  if (decoded.includes('\0')) return null;

  let rel = decoded.replace(/^\/+/, '').replace(/\\/g, '/');
  if (!rel) rel = 'index.html';

  const segments = rel.split('/');
  if (segments.some((seg) => !seg || seg === '..' || seg.startsWith('.'))) return null;
  if (rel.startsWith('api/') || rel.startsWith('lib/') || rel === 'server.js') return null;

  let target = path.resolve(ROOT, rel);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;

  try {
    if (fs.statSync(target).isDirectory()) {
      rel = rel.replace(/\/+$/, '') + '/index.html';
      target = path.join(target, 'index.html');
    }
  } catch (err) {
    if (!path.extname(rel)) {
      rel += '.html';
      target += '.html';
    }
  }

  try {
    if (!fs.statSync(target).isFile()) return null;
  } catch (err) {
    return null;
  }
  return { file: target, rel };
}

async function handleApi(req, res, pathname, searchParams) {
  const apiName = pathname === '/sitemap.xml'
    ? 'sitemap'
    : pathname === '/robots.txt'
      ? 'robots'
      : pathname.replace(/^\/api\//, '').replace(/\/+$/, '');

  if (!/^[a-z0-9-]+$/i.test(apiName)) return false;

  const file = path.join(ROOT, 'api', apiName + '.js');
  if (!fs.existsSync(file)) return false;

  res.on('finish', () => {
    console.log(`[api] ${req.method} ${pathname} -> ${res.statusCode}`);
  });

  const raw = await readBody(req);
  req.body = raw.length ? raw.toString('utf8') : '';
  req.query = Object.fromEntries(searchParams.entries());
  decorateResponse(res);

  try {
    const handler = require(file);
    await handler(req, res);
    if (!res.writableEnded) {
      res.statusCode = 204;
      res.end();
    }
  } catch (err) {
    console.error(`[api] ${req.method} ${pathname} failed:`, err && err.message ? err.message : err);
    if (!res.headersSent) res.status(500).json({ error: 'Internal server error' });
    else if (!res.writableEnded) res.end();
  }
  return true;
}

function serveStatic(req, res, pathname) {
  const item = resolveStatic(pathname);
  if (!item) return false;

  const ext = path.extname(item.file).toLowerCase();
  let body = fs.readFileSync(item.file);
  const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };

  if (item.rel === 'assets/js/config.js' && HAS_ADMIN_REGISTER) {
    body = Buffer.from(body.toString('utf8').replace(/AUTH_API:\s*false/, 'AUTH_API: true'), 'utf8');
  }
  if (['.html', '.js', '.css', '.json', '.webmanifest'].includes(ext)) {
    headers['Cache-Control'] = 'no-store';
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') res.end();
  else res.end(body);
  return true;
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://' + (req.headers.host || HOST + ':' + PORT));
    const pathname = url.pathname;

    if (req.method === 'GET' || req.method === 'HEAD' || pathname.startsWith('/api/') || pathname === '/sitemap.xml' || pathname === '/robots.txt') {
      const handledApi = await handleApi(req, res, pathname, url.searchParams);
      if (handledApi) return;
    }

    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method not allowed');
      return;
    }

    if (serveStatic(req, res, pathname)) return;

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    console.error('[server] request failed:', err && err.message ? err.message : err);
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Internal server error');
    } else if (!res.writableEnded) {
      res.end();
    }
  }
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Stop the other server (for example Live Server) and run node server.js again.`);
  } else {
    console.error('Server error:', err && err.message ? err.message : err);
  }
  process.exitCode = 1;
});

server.listen(PORT, HOST, () => {
  console.log(`StylePoint running at http://${HOST}:${PORT}`);
  if (HAS_ADMIN_REGISTER) {
    console.log('Admin signup enabled: /api/register creates pre-confirmed Supabase users.');
  } else {
    console.log('SUPABASE_SERVICE_ROLE_KEY is missing from .env. /api/register is disabled; add it to enable unlimited Supabase admin signups.');
  }
});
