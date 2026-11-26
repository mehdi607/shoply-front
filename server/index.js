// Serveur de production : l'API + le site compilé (npm run build, puis npm start).
// Fonctionne en local et chez un hébergeur (Render, Railway…) derrière son proxy HTTPS.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createGzip } from 'node:zlib';
import { apiHandler } from './api.js';
import { db } from './db.js';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const assets = join(dist, 'assets') + sep;
const port = Number(process.env.PORT ?? 3000);
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.json': 'application/json', '.ico': 'image/x-icon',
};
const compressible = new Set(['.html', '.js', '.css', '.svg', '.json']);

if (!existsSync(join(dist, 'index.html'))) {
  console.error('Le site n’est pas compilé : lancez « npm run build » avant « npm start ».');
  process.exit(1);
}

const security = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

function serveFile(req, res) {
  let path;
  try {
    path = normalize(decodeURIComponent((req.url ?? '/').split('?')[0]));
  } catch {
    res.writeHead(400).end();
    return;
  }
  let file = join(dist, path);
  const inside = file.startsWith(dist + sep) || file === dist;
  const exists = inside && existsSync(file) && statSync(file).isFile();
  // Un fichier de build manquant renvoie 404 ; toute autre adresse affiche l'application (routes React).
  if (!exists && file.startsWith(assets)) {
    res.writeHead(404, security).end();
    return;
  }
  if (!exists) file = join(dist, 'index.html');

  const ext = extname(file);
  const gzip = compressible.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] ?? '');
  res.writeHead(200, {
    ...security,
    'Content-Type': types[ext] ?? 'application/octet-stream',
    'Cache-Control': file.startsWith(assets) ? 'public, max-age=31536000, immutable' : 'no-cache',
    Vary: 'Accept-Encoding',
    ...(gzip && { 'Content-Encoding': 'gzip' }),
  });
  if (req.method === 'HEAD') return res.end();
  const stream = createReadStream(file);
  (gzip ? stream.pipe(createGzip()) : stream).pipe(res);
}

const server = createServer((req, res) => {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('ok');
    return;
  }
  apiHandler(req, res, () => serveFile(req, res));
});

server.listen(port, () => console.log(`Shoply : http://localhost:${port}`));

// Arrêt propre quand l'hébergeur redémarre le service : la base est fermée correctement.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => {
      db.close();
      process.exit(0);
    });
  });
}
