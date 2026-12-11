# تحويل بَصيرة إلى Cloudflare Workers + D1

## الهدف
Next.js 15 على Workers عبر vinext (توصية Cloudflare الحالية لتطبيقات Next.js الجديدة) أو OpenNext، مع D1 كقاعدة بيانات و`BASIRA_DEMO=off` في الإنتاج.

## ما جاهز الآن
- `db/schema.sql` — 27 جدولًا + عمود `ai_consent_at` (يُنفَّذ بـ`wrangler d1 execute --file`).
- `lib/db/d1-driver.ts` — نفس عمليات `all/one/run/exec` فوق D1 (غير متزامنة)، جاهزة للتبديل.
- `lib/password-webcrypto.ts` — PBKDF2-SHA256 بـWebCrypto بنفس صيغة التجزئة الحالية.
- `lib/secrets.ts` — تشفير AES-256-GCM (يحتاج نسخة async بـcrypto.subtle على Workers).

## الخطوات
1. `npm i -D wrangler` ثم `npx wrangler d1 create basira` وأخذ `database_id`.
2. `wrangler.toml`:
   ```toml
   name = "basira"
   compatibility_date = "2026-12-01"
   compatibility_flags = ["nodejs_compat"]
   [[d1_databases]]
   binding = "DB"
   database_name = "basira"
   database_id = "<id>"
   ```
3. `npx wrangler d1 execute basira --file=db/schema.sql --remote`
4. الـseed: تحويل `lib/seed.ts` إلى `db/seed.sql` (INSERT فقط) أو تشغيله مرة واحدة عبر مسار إداري محمي.
5. **طبقة البيانات (أكبر خطوة):**
   - `lib/db.ts` تصدّر `all/one/run` **async** مبنية على `createD1(env.DB)`.
   - إضافة `await` في كل نداء. الملفات المتأثرة: `app/page.tsx`, `app/admin/page.tsx`, `app/dashboard/page.tsx`, `app/community/page.tsx`, `app/community/[id]/page.tsx`, `app/awareness/page.tsx`, `app/awareness/[slug]/page.tsx`, `app/islam/page.tsx`, `app/sources/page.tsx`, `app/lab/page.tsx`, `app/lab/[slug]/page.tsx`, `app/critical-thinking/page.tsx`, `app/critical-thinking/[slug]/page.tsx`, `app/search/page.tsx`, `app/assistant/page.tsx`, `app/assistant/[id]/page.tsx`, `app/analyzer/[id]/page.tsx`, `app/decisions/[id]/page.tsx`, `app/media-lab/page.tsx`, `app/self-awareness/page.tsx`, وكل ملفات `app/actions/*.ts` و`app/api/assistant/route.ts` و`lib/auth.ts` و`lib/ai.ts` و`lib/secrets.ts`.
6. `lib/password.ts` → نسخة async بـ`hashPasswordWeb/verifyPasswordWeb`، وتحديث `loginAction/signupAction/changePasswordAction/resetPasswordAction`.
7. `lib/secrets.ts` → تشفير/فك تشفير async بـ`crypto.subtle` (AES-GCM)، و`aiKey()` تصبح async (تُستدعى في مسار الـAPI فقط).
8. الأسرار: `npx wrangler secret put BASIRA_SECRET_KEY` / `AI_API_KEY` / `AI_BASE_URL` / `AI_MODEL`.
9. البناء والنشر: `npx opennextjs-cloudflare build && npx wrangler deploy` (أو أوامر vinext)، ثم `basira.<subdomain>.workers.dev`.
10. تحقق: تسجيل حساب → دخول → نشر سؤال (يظهر «قيد المراجعة») → موافقة مشرف → ظهور → محادثة مساعد برد حقيقي → تقرير قرار → صور موبايل.

## مخاطر معروفة
- D1: حد 100 معامل لكل استعلام (استعلاماتنا صغيرة)، لا معاملات عبر انتظارات متعددة (نستخدم `batch` لو احتجنا)، حد حجم صف 1MB.
- PBKDF2 على Workers: احسب التكرارات (120k) واختبر زمن الاستجابة.
- `cookies()` وServer Actions مدعومة، لكن Node middleware غير مدعوم (لا نستخدم middleware).
- الـseed يجب أن يكون idempotent (`INSERT OR IGNORE`) لأن D1 لا يدعم معاملات طويلة.
