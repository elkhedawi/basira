/**
 * نفس صيغة التجزئة في lib/password.ts لكن بـWebCrypto (تعمل على Workers بلا node:crypto).
 * التنسيق: pbkdf2$<iterations>$<salt-hex>$<hash-hex>
 */
// Cloudflare Workers caps WebCrypto PBKDF2 at 100_000 iterations.
const ITERATIONS = 100_000;
const KEYLEN = 32;

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function fromHex(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

async function derive(password: string, salt: Uint8Array, iterations: number, len: number) {
  const key = await crypto.subtle.importKey("raw", enc.encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  return crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations, hash: "SHA-256" }, key, len * 8);
}

export async function hashPasswordWeb(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const bits = await derive(password, salt, ITERATIONS, KEYLEN);
  return `pbkdf2$${ITERATIONS}$${toHex(salt.buffer as ArrayBuffer)}$${toHex(bits)}`;
}

export async function verifyPasswordWeb(password: string, stored: string): Promise<boolean> {
  const [alg, iterStr, saltHex, hashHex] = stored.split("$");
  if (alg !== "pbkdf2") return false; // صيغة scrypt القديمة تحتاج مسار Node
  const bits = await derive(password, fromHex(saltHex), Number(iterStr), hashHex.length / 2);
  return toHex(bits) === hashHex;
}
