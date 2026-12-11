import { one, run, uid, nowIso, setSetting } from "./db";
import { hashPassword } from "./password";

let done = false;

/**
 * تهيئة لمرة واحدة على قاعدة D1: إنشاء حساب المدير من متغيّرات البيئة
 * (BASIRA_SEED_ADMIN_EMAIL / BASIRA_SEED_ADMIN_PASSWORD) وإعدادات الموقع الافتراضية.
 * لا تحفظ أي كلمة مرور في الكود أو المستودع.
 */
export async function ensureBootstrap() {
  if (done) return;
  done = true;
  try {
    const email = process.env.BASIRA_SEED_ADMIN_EMAIL;
    const pw = process.env.BASIRA_SEED_ADMIN_PASSWORD;
    if (!email || !pw) return;
    const row = await one<{ c: number }>("SELECT COUNT(*) c FROM users WHERE role = 'admin'");
    if ((row?.c ?? 0) > 0) return;
    const hash = await hashPassword(pw);
    await run(
      "INSERT INTO users (id, email, name, password_hash, role, email_verified, created_at) VALUES (?,?,?,?,?,?,?)",
      uid("usr_"), email.toLowerCase(), "مدير المنصة", hash, "admin", 1, nowIso()
    );
    await setSetting("site_name", "بَصيرة | BASIRA");
    await setSetting("ai_provider", "openai");
    await setSetting("ai_model", "gpt-4o-mini");
    await setSetting("community_moderation", "manual");
  } catch {
    /* لا نُسقط الطلب بسبب التهيئة */
  }
}
