import crypto from "node:crypto";
import { one, run, nowIso } from "./db";

const SALT = "basira-secrets-v1";

function masterKey(): Buffer {
  const src = process.env.BASIRA_SECRET_KEY || process.env.BASIRA_SESSION_SECRET || "";
  if (!src) throw new Error("BASIRA_SECRET_KEY/BASIRA_SESSION_SECRET غير مضبوط");
  return crypto.createHash("sha256").update(SALT + src).digest();
}

export function encryptSecret(plain: string) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", masterKey(), iv);
  const enc = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return {
    ciphertext: enc.toString("base64"),
    iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"),
  };
}

export function decryptSecret(row: { ciphertext: string; iv: string; tag: string }): string | null {
  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", masterKey(), Buffer.from(row.iv, "base64"));
    decipher.setAuthTag(Buffer.from(row.tag, "base64"));
    return Buffer.concat([decipher.update(Buffer.from(row.ciphertext, "base64")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

export async function setSecret(name: string, value: string) {
  const e = encryptSecret(value);
  await run(
    `INSERT INTO secrets (name, ciphertext, iv, tag, updated_at) VALUES (?,?,?,?,?)
     ON CONFLICT(name) DO UPDATE SET ciphertext=excluded.ciphertext, iv=excluded.iv, tag=excluded.tag, updated_at=excluded.updated_at`,
    name, e.ciphertext, e.iv, e.tag, nowIso()
  );
}

export async function getSecret(name: string): Promise<string | null> {
  const row = await one<{ ciphertext: string; iv: string; tag: string }>("SELECT ciphertext, iv, tag FROM secrets WHERE name = ?", name);
  return row ? decryptSecret(row) : null;
}

export async function clearSecret(name: string) {
  await run("DELETE FROM secrets WHERE name = ?", name);
}

export async function secretUpdatedAt(name: string): Promise<string | null> {
  const row = await one<{ updated_at: string }>("SELECT updated_at FROM secrets WHERE name = ?", name);
  return row ? row.updated_at : null;
}
