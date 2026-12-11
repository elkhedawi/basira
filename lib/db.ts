type DatabaseSync = any;
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { seed } from "./seed";

type Global = typeof globalThis & { __basiraDb?: DatabaseSync };

const dbPath = process.env.BASIRA_DB_PATH || path.join(process.cwd(), "data", "basira.db");

export async function getDb(): Promise<DatabaseSync> {
  const g = globalThis as Global;
  if (g.__basiraDb) return g.__basiraDb;
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const { DatabaseSync: Ctor } = await import("node:sqlite");
  const db = new Ctor(dbPath);
  db.exec("PRAGMA journal_mode=WAL;");
  db.exec("PRAGMA foreign_keys=ON;");
  db.exec("PRAGMA busy_timeout=5000;");
  migrate(db);
  seed(db);
  g.__basiraDb = db;
  return db;
}

function migrate(db: DatabaseSync) {
  db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'user',
  avatar TEXT, interests TEXT, email_verified INTEGER NOT NULL DEFAULT 0, ai_consent_at TEXT,
  created_at TEXT NOT NULL, last_login_at TEXT
);
CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL, expires_at TEXT NOT NULL, user_agent TEXT
);
CREATE TABLE IF NOT EXISTS password_resets (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL, expires_at TEXT NOT NULL, used INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS goals (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, target_date TEXT, done INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS habits (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS habit_logs (
  id TEXT PRIMARY KEY, habit_id TEXT NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL, day TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS conversations (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, mode TEXT NOT NULL DEFAULT 'general',
  created_at TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, conversation_id TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
  role TEXT NOT NULL, content TEXT NOT NULL, rating INTEGER, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS saved_items (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  item_type TEXT NOT NULL, item_id TEXT NOT NULL, title TEXT NOT NULL,
  href TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS awareness (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, category TEXT NOT NULL,
  summary TEXT NOT NULL, fact TEXT NOT NULL, question TEXT NOT NULL, action TEXT NOT NULL,
  source_name TEXT NOT NULL, source_ref TEXT, source_url TEXT, published_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS challenges (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, goal TEXT NOT NULL,
  days INTEGER NOT NULL, category TEXT NOT NULL, tasks TEXT NOT NULL, pre_questions TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_id TEXT NOT NULL REFERENCES challenges(id) ON DELETE CASCADE,
  started_at TEXT NOT NULL, done_days TEXT NOT NULL DEFAULT '[]', pre_score INTEGER, post_score INTEGER
);
CREATE TABLE IF NOT EXISTS lessons (
  id TEXT PRIMARY KEY, slug TEXT UNIQUE NOT NULL, title TEXT NOT NULL, track TEXT NOT NULL,
  level INTEGER NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL, exercise TEXT NOT NULL,
  quiz TEXT NOT NULL, refs TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id TEXT NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  score INTEGER NOT NULL, total INTEGER NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, kind TEXT NOT NULL, trust_level TEXT NOT NULL,
  url TEXT, note TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS islam_items (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, text TEXT NOT NULL,
  reference TEXT NOT NULL, url TEXT, explanation TEXT NOT NULL, category TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  alias TEXT NOT NULL, category TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'published', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, alias TEXT NOT NULL,
  body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'published', created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reactions (
  id TEXT PRIMARY KEY, post_id TEXT NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS reports (
  id TEXT PRIMARY KEY, target_type TEXT NOT NULL, target_id TEXT NOT NULL,
  reporter_id TEXT NOT NULL, reason TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS mood_logs (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL, mood TEXT NOT NULL, note TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS decisions (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS analyses (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  situation TEXT NOT NULL, payload TEXT NOT NULL, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS secrets (
  name TEXT PRIMARY KEY, ciphertext TEXT NOT NULL, iv TEXT NOT NULL, tag TEXT NOT NULL, updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY, value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS audit_log (
  id TEXT PRIMARY KEY, user_id TEXT, action TEXT NOT NULL, meta TEXT, created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS screen_time_logs (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day TEXT NOT NULL, minutes INTEGER NOT NULL, note TEXT, created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_conv ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status, created_at);
CREATE INDEX IF NOT EXISTS idx_habit_logs ON habit_logs(user_id, day);
  `);
  // ترحيلات إضافية (SQLite لا يدعم ADD COLUMN IF NOT EXISTS)
  for (const stmt of ["ALTER TABLE users ADD COLUMN ai_consent_at TEXT"]) {
    try { db.exec(stmt); } catch { /* موجود بالفعل */ }
  }
}

export type Executor = {
  all<T = any>(sql: string, params: unknown[]): Promise<T[]>;
  one<T = any>(sql: string, params: unknown[]): Promise<T | null>;
  run(sql: string, params: unknown[]): Promise<unknown>;
  exec(sql: string): Promise<unknown>;
};

let executor: Executor | null = null;
export function setExecutor(e: Executor | null) { executor = e; }

async function localExecutor(): Promise<Executor> {
  const db = await getDb();
  return {
    async all(sql, params) { return db.prepare(sql).all(...coerce(params)) as any[]; },
    async one(sql, params) { return (db.prepare(sql).get(...coerce(params)) ?? null) as any; },
    async run(sql, params) { return db.prepare(sql).run(...coerce(params)); },
    async exec(sql) { return db.exec(sql); },
  };
}

async function ex(): Promise<Executor> {
  if (executor) return executor;
  const g = globalThis as any;
  if (g.__BASIRA_D1__) { executor = (await import("./db/d1-driver")).createD1(g.__BASIRA_D1__); return executor; }
  // Cloudflare Workers: D1 binding from the OpenNext request context.
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const env = (getCloudflareContext() as any)?.env;
    if (env?.DB) {
      executor = (await import("./db/d1-driver")).createD1(env.DB);
      await (await import("./bootstrap")).ensureBootstrap();
      return executor;
    }
  } catch { /* محليًا: لا يوجد سياق Cloudflare */ }
  executor = await localExecutor();
  return executor;
}

export async function all<T = any>(sql: string, ...params: unknown[]): Promise<T[]> { return (await ex()).all<T>(sql, params); }
export async function one<T = any>(sql: string, ...params: unknown[]): Promise<T | null> { return (await ex()).one<T>(sql, params); }
export async function run(sql: string, ...params: unknown[]) { return (await ex()).run(sql, params); }

export async function setting(key: string): Promise<string | null> {
  const row = await one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key);
  return row ? row.value : null;
}

export async function setSetting(key: string, value: string) {
  await run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", key, value);
}

export async function audit(userId: string | null, action: string, meta?: unknown) {
  await run("INSERT INTO audit_log (id, user_id, action, meta, created_at) VALUES (?, ?, ?, ?, ?)",
    uid("aud_"), userId, action, meta ? JSON.stringify(meta) : null, nowIso());
}

export function uid(prefix = ""): string {
  return prefix + crypto.randomUUID().replace(/-/g, "").slice(0, 24);
}

export function nowIso(): string {
  return new Date().toISOString();
}

function coerce(params: unknown[]): any[] {
  return params.map((p) => {
    if (typeof p === "boolean") return p ? 1 : 0;
    if (p === undefined) return null;
    return p as any;
  });
}

