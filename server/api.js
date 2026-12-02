import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { db } from './db.js';
import { CATEGORIES, PRODUCTS } from '../src/data/products.js';
import { LEGAL_PAGES } from '../src/data/legal.js';
import { productPath } from '../src/lib/shop.js';
import { sendWelcomeEmail } from './mailer.js';
import { DUMMY_HASH, hashPassword, verifyPassword } from './passwords.js';

const COOKIE = 'shoply_session';
const SESSION_DAYS = 30;
const MAX_BODY = 10 * 1024;
const LIMIT = { attempts: 5, windowMs: 15 * 60 * 1000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const q = {
  userByEmail: db.prepare('SELECT id, email, name, password_hash FROM users WHERE email = ?'),
  insertUser: db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?) RETURNING id, email, name'),
  insertSession: db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)'),
  userBySession: db.prepare(`SELECT u.id, u.email, u.name FROM sessions s JOIN users u ON u.id = s.user_id
                             WHERE s.token_hash = ? AND s.expires_at > ?`),
  deleteSession: db.prepare('DELETE FROM sessions WHERE token_hash = ?'),
  purgeSessions: db.prepare('DELETE FROM sessions WHERE expires_at <= ?'),
  listUsers: db.prepare('SELECT id, email, name, created_at FROM users ORDER BY id DESC LIMIT 1000'),
  countUsers: db.prepare('SELECT COUNT(*) AS total FROM users'),
};

// --- Administration ---------------------------------------------------------
// Accès protégé par ADMIN_PASSWORD (fichier .env ou tableau de bord de l'hébergeur),
// indépendant des comptes clients : s'inscrire avec votre e-mail ne donne aucun droit.
const ADMIN_COOKIE = 'shoply_admin';
const ADMIN_HOURS = 12;
const adminSessions = new Map(); // empreinte du jeton → date d'expiration (perdues au redémarrage, c'est voulu)

function adminPassword() {
  const value = process.env.ADMIN_PASSWORD ?? '';
  return value.length >= 12 ? value : null; // trop court = administration désactivée
}

function isAdmin(req) {
  const token = readCookie(req, ADMIN_COOKIE);
  const expires = token && adminSessions.get(sha256(token));
  if (!expires) return false;
  if (expires < Date.now()) {
    adminSessions.delete(sha256(token));
    return false;
  }
  return true;
}

function adminCookie(req, token, maxAge) {
  return sessionCookie(req, token, maxAge).replace(`${COOKIE}=`, `${ADMIN_COOKIE}=`);
}

// Derrière le proxy d'un hébergeur, l'adresse réelle du visiteur est dans X-Forwarded-For.
// TRUST_PROXY=1 n'est à mettre que dans ce cas, sinon n'importe qui pourrait la falsifier.
const clientIp = (req) =>
  process.env.TRUST_PROXY === '1'
    ? String(req.headers['x-forwarded-for'] ?? '').split(',')[0].trim() || req.socket.remoteAddress
    : req.socket.remoteAddress;

const sha256 = (value) => createHash('sha256').update(value).digest('hex');
const publicUser = ({ id, email, name }) => ({ id, email, name });

// Limite les essais de connexion (mémoire du processus ; un vrai déploiement utiliserait Redis ou la base).
const failures = new Map();
function tooManyAttempts(key) {
  const entry = failures.get(key);
  if (!entry || Date.now() - entry.since > LIMIT.windowMs) return false;
  return entry.count >= LIMIT.attempts;
}
function recordFailure(key) {
  const entry = failures.get(key);
  if (!entry || Date.now() - entry.since > LIMIT.windowMs) failures.set(key, { count: 1, since: Date.now() });
  else entry.count += 1;
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
}

function readCookie(req, name) {
  const match = (req.headers.cookie ?? '').split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function sessionCookie(req, token, maxAge) {
  const forwarded = process.env.TRUST_PROXY === '1' && req.headers['x-forwarded-proto'] === 'https';
  const secure = forwarded || req.socket.encrypted || process.env.NODE_ENV === 'production';
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? '; Secure' : ''}`;
}

async function readJson(req) {
  if (!(req.headers['content-type'] ?? '').startsWith('application/json')) throw new HttpError(415, 'Format attendu : JSON.');
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new HttpError(413, 'Requête trop volumineuse.');
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (typeof body !== 'object' || body === null) throw new Error();
    return body;
  } catch {
    throw new HttpError(400, 'JSON invalide.');
  }
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function credentials(body, { withName = false } = {}) {
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!EMAIL.test(email) || email.length > 254) throw new HttpError(400, 'Adresse e-mail invalide.');
  // 128 caractères max : un mot de passe géant ralentirait volontairement le serveur.
  if (password.length < 8 || password.length > 128) throw new HttpError(400, 'Le mot de passe doit contenir entre 8 et 128 caractères.');
  if (withName && (!name || name.length > 80)) throw new HttpError(400, 'Indiquez votre nom (80 caractères max).');
  return { email, password, name };
}

function openSession(req, res, user) {
  const token = randomBytes(32).toString('base64url');
  const expires = Date.now() + SESSION_DAYS * 864e5;
  q.purgeSessions.run(Date.now());
  q.insertSession.run(sha256(token), user.id, expires);
  send(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(req, token, SESSION_DAYS * 86400) });
}

const routes = {
  async 'POST /api/admin/login'(req, res) {
    const expected = adminPassword();
    if (!expected) throw new HttpError(503, 'Administration désactivée : définissez ADMIN_PASSWORD (12 caractères minimum).');
    const body = await readJson(req);
    const password = typeof body.password === 'string' ? body.password : '';
    const key = `admin|${clientIp(req)}`;
    if (tooManyAttempts(key)) throw new HttpError(429, 'Trop de tentatives. Réessayez dans 15 minutes.');
    // Comparaison à temps constant des empreintes : la durée ne révèle rien du mot de passe.
    const ok = timingSafeEqual(createHash('sha256').update(password).digest(), createHash('sha256').update(expected).digest());
    if (!ok) {
      recordFailure(key);
      throw new HttpError(401, 'Mot de passe administrateur incorrect.');
    }
    failures.delete(key);
    const token = randomBytes(32).toString('base64url');
    adminSessions.set(sha256(token), Date.now() + ADMIN_HOURS * 3600e3);
    send(res, 200, { ok: true }, { 'Set-Cookie': adminCookie(req, token, ADMIN_HOURS * 3600) });
  },

  async 'POST /api/admin/logout'(req, res) {
    const token = readCookie(req, ADMIN_COOKIE);
    if (token) adminSessions.delete(sha256(token));
    send(res, 200, { ok: true }, { 'Set-Cookie': adminCookie(req, '', 0) });
  },

  async 'GET /api/admin/users'(req, res) {
    if (!adminPassword()) throw new HttpError(503, 'Administration désactivée : définissez ADMIN_PASSWORD (12 caractères minimum).');
    if (!isAdmin(req)) throw new HttpError(401, 'Connexion administrateur requise.');
    send(res, 200, { total: q.countUsers.get().total, users: q.listUsers.all().map((u) => ({ ...u })) });
  },

  async 'POST /api/auth/register'(req, res) {
    const { email, password, name } = credentials(await readJson(req), { withName: true });
    if (q.userByEmail.get(email)) throw new HttpError(409, 'Un compte existe déjà avec cette adresse.');
    let user;
    try {
      user = q.insertUser.get(email, name, await hashPassword(password));
    } catch (error) {
      if (String(error.message).includes('UNIQUE')) throw new HttpError(409, 'Un compte existe déjà avec cette adresse.');
      throw error;
    }
    openSession(req, res, user);
    // Envoyé après la réponse : l'inscription n'attend pas le serveur d'e-mails.
    sendWelcomeEmail(user);
  },

  async 'POST /api/auth/login'(req, res) {
    const { email, password } = credentials(await readJson(req));
    const key = `${clientIp(req)}|${email}`;
    if (tooManyAttempts(key)) throw new HttpError(429, 'Trop de tentatives. Réessayez dans 15 minutes.');
    const user = q.userByEmail.get(email);
    const ok = await verifyPassword(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !ok) {
      recordFailure(key);
      // Même message dans les deux cas : on ne révèle pas si l'adresse a un compte.
      throw new HttpError(401, 'E-mail ou mot de passe incorrect.');
    }
    failures.delete(key);
    openSession(req, res, user);
  },

  async 'POST /api/auth/logout'(req, res) {
    const token = readCookie(req, COOKIE);
    if (token) q.deleteSession.run(sha256(token));
    send(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(req, '', 0) });
  },

  async 'GET /api/auth/me'(req, res) {
    const token = readCookie(req, COOKIE);
    const user = token ? q.userBySession.get(sha256(token), Date.now()) : null;
    send(res, 200, { user: user ? publicUser(user) : null });
  },
};

// --- Référencement : robots.txt et sitemap.xml générés avec l'adresse réelle du site.
function siteOrigin(req) {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, '');
  const proto = process.env.TRUST_PROXY === '1' ? String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0] : 'http';
  return `${proto}://${req.headers.host}`;
}

function sendSeoFile(req, res, path) {
  const origin = siteOrigin(req);
  if (path === '/robots.txt') {
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`User-agent: *\nDisallow: /admin\nDisallow: /panier\nDisallow: /commande\nDisallow: /favoris\nDisallow: /api/\n\nSitemap: ${origin}/sitemap.xml\n`);
    return;
  }
  const paths = ['/', ...CATEGORIES.map((c) => `/categorie/${c.slug}`), ...PRODUCTS.map(productPath), ...LEGAL_PAGES.map((p) => `/infos/${p.slug}`)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}\n</urlset>\n`;
  res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
  res.end(xml);
}

// Middleware compatible Node http et Vite (dev et preview).
export async function apiHandler(req, res, next) {
  const path = (req.url ?? '').split('?')[0];
  if (req.method === 'GET' && (path === '/robots.txt' || path === '/sitemap.xml')) return sendSeoFile(req, res, path);
  if (!path.startsWith('/api/')) return next?.();
  const route = routes[`${req.method} ${path}`];
  try {
    if (!route) throw new HttpError(404, 'Route inconnue.');
    // Protection CSRF : une requête qui modifie l'état doit venir du site lui-même.
    if (req.method !== 'GET') {
      const origin = req.headers.origin;
      if (origin && new URL(origin).host !== req.headers.host) throw new HttpError(403, 'Origine refusée.');
    }
    await route(req, res);
  } catch (error) {
    if (error instanceof HttpError) return send(res, error.status, { error: error.message });
    console.error(error);
    send(res, 500, { error: 'Erreur interne du serveur.' });
  }
}
