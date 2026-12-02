import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const here = dirname(fileURLToPath(import.meta.url));
// Le fichier de base reste hors de `public/` et hors du dépôt Git (voir .gitignore).
const file = process.env.SHOPLY_DB ?? join(here, 'data', 'shoply.db');
if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true });

export const db = new DatabaseSync(file);
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
    name          TEXT NOT NULL,
    password_hash TEXT NOT NULL,          -- empreinte scrypt, jamais le mot de passe
    created_at    TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,          -- SHA-256 du jeton : le jeton lui-même n'est pas stocké
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);

  CREATE TABLE IF NOT EXISTS orders (
    id         INTEGER PRIMARY KEY,
    user_id    INTEGER REFERENCES users(id) ON DELETE SET NULL,
    email      TEXT NOT NULL,
    name       TEXT NOT NULL,
    address    TEXT NOT NULL,
    zip        TEXT NOT NULL,
    city       TEXT NOT NULL,
    items      TEXT NOT NULL,              -- JSON : produits, tailles, quantités, prix au moment de la commande
    subtotal   INTEGER NOT NULL,           -- montants en centimes
    discount   INTEGER NOT NULL DEFAULT 0,
    shipping   INTEGER NOT NULL,
    total      INTEGER NOT NULL,
    promo_code TEXT,
    status     TEXT NOT NULL DEFAULT 'reçue',
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS orders_user ON orders(user_id);
`);
