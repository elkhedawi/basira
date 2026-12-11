import crypto from "node:crypto";
import { hashPasswordWeb, verifyPasswordWeb } from "./password-webcrypto";

/**
 * تجزئة كلمات المرور.
 * التنسيق الحالي: pbkdf2$<iterations>$<salt-hex>$<hash-hex>  (متاح على Node وWorkers عبر WebCrypto)
 * ونقبل قراءة التنسيق القديم scrypt$<salt>$<key> للحسابات الموجودة.
 */
// Cloudflare Workers caps WebCrypto PBKDF2 at 100_000 iterations.
const ITERATIONS = 100_000;
const KEYLEN = 32;

export function hashPasswordSync(pw: string): string {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(pw.normalize("NFKC"), salt, ITERATIONS, KEYLEN, "sha256");
  return `pbkdf2$${ITERATIONS}$${salt.toString("hex")}$${hash.toString("hex")}`;
}

export function verifyPasswordSync(pw: string, stored: string): boolean {
  try {
    const parts = stored.split("$");
    const norm = pw.normalize("NFKC");
    if (parts[0] === "pbkdf2" && parts.length === 4) {
      const iterations = Number(parts[1]);
      const salt = Buffer.from(parts[2], "hex");
      const expected = Buffer.from(parts[3], "hex");
      const actual = crypto.pbkdf2Sync(norm, salt, iterations, expected.length, "sha256");
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    }
    if (parts[0] === "scrypt" && parts.length === 3) {
      const salt = Buffer.from(parts[1], "hex");
      const expected = Buffer.from(parts[2], "hex");
      const actual = crypto.scryptSync(norm, salt, expected.length);
      return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    }
    return false;
  } catch {
    return false;
  }
}

/** واجهة غير متزامنة (تُستخدم في Server Actions، ومتوافقة مع نسخة WebCrypto على Workers). */
export async function hashPassword(pw: string): Promise<string> {
  // WebCrypto: يعمل على Workers وعلى Node معًا وبنفس صيغة التجزئة.
  return hashPasswordWeb(pw);
}

export async function verifyPassword(pw: string, stored: string): Promise<boolean> {
  if (stored.startsWith("pbkdf2$")) return verifyPasswordWeb(pw, stored);
  try {
    return verifyPasswordSync(pw, stored);
  } catch {
    return false;
  }
}
