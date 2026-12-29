// Dependency-free production asset server for local use only.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { execFile } = require('node:child_process');

const HOST = '127.0.0.1';
const DEFAULT_PORT = 4174;
const ROOT = path.resolve(__dirname, '../dist');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wasm': 'application/wasm',
};
// Cloudflare's global header rule is authoritative for local security policy.
// Ignore HSTS on loopback HTTP and keep local caching disabled.
function readSecurityHeaders() {
  const lines = fs.readFileSync(path.resolve(__dirname, '../public/_headers'), 'utf8').split(/\r?\n/);
  const headers = {};
  let globalRule = false;
  for (const line of lines) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (!/^\s/.test(line)) {
      globalRule = line.trim() === '/*';
      continue;
    }
    if (!globalRule) continue;
    const separator = line.indexOf(':');
    if (separator < 0) continue;
    const name = line.slice(0, separator).trim();
    if (['strict-transport-security', 'cache-control'].includes(name.toLowerCase())) continue;
    headers[name] = line.slice(separator + 1).trim();
  }
  if (!headers['Content-Security-Policy']) throw new Error('Missing global Content-Security-Policy in public/_headers');
  return headers;
}
const securityHeaders = readSecurityHeaders();

function createLocalServer(root = ROOT) {
  root = path.resolve(root);
  return http.createServer(async (req, res) => {
    function sendError(status, message) {
      res.writeHead(status, { ...securityHeaders, 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : message);
    }

    const port = req.socket.localPort;
    if (req.headers.host !== `${HOST}:${port}`) return sendError(403, 'Local access only.');
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.setHeader('Allow', 'GET, HEAD');
      return sendError(405, 'Method not allowed.');
    }

    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, `http://${HOST}:${port}`).pathname);
    } catch {
      return sendError(400, 'Invalid URL.');
    }

    if (/[\\:\x00]/.test(pathname) || pathname.split('/').includes('..')) return sendError(403, 'Forbidden.');
    if (pathname === '/') pathname = '/index.html';
    const filename = path.resolve(root, '.' + pathname);
    const relative = path.relative(root, filename);
    if (!relative || relative.startsWith('..' + path.sep) || path.isAbsolute(relative)) return sendError(403, 'Forbidden.');

    try {
      const stat = await fs.promises.stat(filename);
      if (!stat.isFile()) return sendError(404, 'Not found.');
      const actual = await fs.promises.realpath(filename);
      const actualRelative = path.relative(await fs.promises.realpath(root), actual);
      if (actualRelative === '..' || actualRelative.startsWith('..' + path.sep) || path.isAbsolute(actualRelative)) return sendError(403, 'Forbidden.');
      const ext = path.extname(filename).toLowerCase();
      res.writeHead(200, {
        ...securityHeaders,
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Content-Length': stat.size,
        'Cache-Control': 'no-cache',
      });
      if (req.method === 'HEAD') return res.end();
      const stream = fs.createReadStream(actual);
      stream.on('error', error => res.destroy(error));
      res.on('close', () => stream.destroy());
      stream.pipe(res);
    } catch (error) {
      if (res.headersSent) return res.destroy(error);
      return sendError(error.code === 'ENOENT' || error.code === 'ENOTDIR' ? 404 : 500, 'Unable to serve the requested file.');
    }
  });
}

function startLocalServer() {
  const port = Number(process.env.BWM_LOCAL_PORT || DEFAULT_PORT);
  if (!Number.isInteger(port) || port < 1024 || port > 65535) {
    console.error('BWM_LOCAL_PORT must be a port between 1024 and 65535.');
    process.exitCode = 1;
    return;
  }
  if (!fs.existsSync(path.join(ROOT, 'index.html'))) {
    console.error('Build not found. Run npm run build first.');
    process.exitCode = 1;
    return;
  }
  const server = createLocalServer();
  const url = `http://${HOST}:${port}/`;
  server.on('error', error => {
    console.error(error.code === 'EADDRINUSE' ? `Port ${port} is already in use. Stop the other server or set BWM_LOCAL_PORT.` : error.message);
    process.exitCode = 1;
  });
  server.listen(port, HOST, () => {
    console.log(`BWM KUL City Walk: ${url}\nPress Ctrl+C to stop.`);
    if (process.argv.includes('--open') && process.platform === 'win32') {
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], error => {
        if (error) console.warn(`Open ${url} in your browser manually.`);
      });
    }
  });
}

if (require.main === module) startLocalServer();
module.exports = { createLocalServer };
