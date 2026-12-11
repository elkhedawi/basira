# خطة النشر — بَصيرة

## الوضع الحالي
- Next.js 15 (App Router) + Server Actions + Route Handler واحد (`/api/assistant`).
- قاعدة البيانات: `node:sqlite` (متزامن) في `lib/db.ts` — المخطط والـseed قياسيان (SQL عادي).
- التجزئة: `node:crypto` scrypt في `lib/password.ts`.
- الجلسات: كوكي httpOnly + جدول `sessions`.
- PWA: `app/manifest.ts` + `public/sw.js`.

## الخيار (أ): Vercel + Postgres — أقل شغل وأقل مخاطرة
**لماذا:** Next.js يعمل أصليًا؛ يبقى تحويل طبقة البيانات فقط. `node:crypto` متاح على Node runtime.
**الخطوات:**
1. قاعدة Postgres (Neon/Supabase) + `DATABASE_URL`.
2. استبدال `lib/db.ts` بسائق `pg`: نفس الجداول (`CREATE TABLE IF NOT EXISTS` نفسه يعمل)، و`all/one/run` تبقى async.
3. تحويل كل نداء لـ`all/one/run` إلى `await` (الصفحات Server Components وServer Actions كلها async أصلًا).
4. `cookies()` تبقى كما هي؛ `secure: true` تلقائيًا في الإنتاج.
5. الأسرار في Vercel: `SESSION_SECRET`, `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`, `DATABASE_URL`.
6. Domain + HTTPS تلقائي.

## الخيار (ب): Cloudflare Workers + D1 — أكثر شغلًا، لكن داخل حساب سيف
- Cloudflare ترشّح حاليًا `vinext` لتطبيقات Next.js الجديدة على Workers، و`OpenNext` مدعوم للتطبيقات القائمة.
  المصدر: https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/
- المدعوم: App Router، Server Actions، Route Handlers، RSC، SSR، PWA assets.
- **ما لا يعمل على Workers كما هو:** `node:sqlite` (نستخدم D1 بدلًا منه) و`node:crypto` scrypt (نستخدم WebCrypto PBKDF2-SHA256).
**الخطوات:**
1. `wrangler` + إعداد adapter (vinext أو OpenNext) + `wrangler.toml` مع binding لـD1.
2. `lib/db.ts`: سائق D1 (`.prepare().bind().all()/first()/run()` — كلها async) + `await` في كل النداءات.
3. `lib/password.ts`: PBKDF2 عبر `crypto.subtle` (100k تكرار، SHA-256، salt عشوائي) مع بادئة إصدار في المخزَّن.
4. `schema.sql` واحد + `wrangler d1 execute --file` للترحيل والـseed.
5. الأسرار: `wrangler secret put AI_API_KEY` … إلخ.
6. صفحة إعدادات المزود: تخزين المفتاح مشفّرًا (AES-GCM بمفتاح رئيسي في secret) بدل env لو أردنا تغييره من اللوحة.

## ما يحتاجه سيف (قبل أي نشر)
| البند | مطلوب لماذا |
|---|---|
| قرار: Cloudflare أم Vercel | يحدد مسار التحويل |
| Cloudflare: موافقته على استخدام إدخال الـvault «Cloudflare login» في الساندبوكس، أو API Token (Workers Scripts:Edit، D1:Edit، Account:Read) + Account ID | إنشاء المشروع وD1 ونشر العامل |
| Vercel: وصول للحساب (token/دخول) | النشر |
| قاعدة Postgres (لو Vercel) | تخزين دائم |
| الدومين أو الموافقة على `*.workers.dev` / `*.vercel.app` | العنوان النهائي |
| قرار: الإنتاج قراءة فقط أم مفتوح للتسجيل والنشر | ضوابط الإطلاق |
| مفتاح AI | يُكتب عبر الـvault بعد النشر (بدون مروره على الشات) |

## قبل الإطلاق (خارج نطاق الديمو)
- إشراف بشري فعلي على المجتمع + سياسة إبلاغ.
- إفصاح واضح عن مزود AI + موافقة قبل إرسال البيانات.
- SMTP للتحقق والاستعادة.
- نسخ احتياطي دوري لقاعدة البيانات + مراقبة أخطاء.
- مراجعة صلاحيات RBAC قبل فتح التسجيل العام.
