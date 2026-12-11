# نشر بَصيرة — خطوات بالعربي

> **اقرأ ده الأول:** المشروع دلوقتي بيشتغل كامل على جهازك بـNode.js (المسار أ). النشر على Cloudflare Workers (المسار ب) **لسه مش جاهز**: الكود بيستخدم `node:sqlite` و`scrypt`، والاتنين مش موجودين على Workers. لازم تحويل طبقة البيانات لـD1 (غير متزامن) الأول — التفاصيل في آخر الملف.

## أ) تشغيل كامل على جهازك (شغال ١٠٠٪ الآن)

**١. ثبّت Node.js 22** من nodejs.org (نسخة LTS) — ده اللي فيه `node:sqlite`.
**٢. فك الضغط وادخل المجلد:** افتح Terminal في مجلد `basira`.
**٣. ثبّت الحزم:**
```
npm install
```
**٤. اعمل ملف `.env.local`** في نفس المجلد بالأسطر دي (غيّر كلمة المرور):
```
BASIRA_SESSION_SECRET=اكتب-هنا-نص-عشوائي-طويل
BASIRA_SEED_ADMIN_EMAIL=admin@basira.local
BASIRA_SEED_ADMIN_PASSWORD=كلمة-مرور-قوية
BASIRA_DEMO=off
```
**٥. ابنِ وشغّل:**
```
npm run build && npm start
```
**٦. افتح** http://localhost:3000 — وسجّل دخول بـ`admin@basira.local` وكلمة المرور اللي كتبتها.

## ب) النشر على Cloudflare (بعد إتمام التحويل — مش جاهز الآن)

**١. سجّل دخول wrangler:**
```
npx wrangler login
```
**٢. اعمل قاعدة D1:**
```
npx wrangler d1 create basira
```
**٣. حط `database_id` اللي طلع في `wrangler.toml` ثم طبّق المخطط:**
```
npx wrangler d1 execute basira --file=db/schema.sql --remote
```
**٤. حمّل بيانات المحتوى:**
```
npx wrangler d1 execute basira --file=db/seed.sql --remote
```
**٥. حط الأسرار:**
```
npx wrangler secret put BASIRA_SECRET_KEY
```
**٦. ابنِ وانشر:**
```
npx opennextjs-cloudflare build && npx wrangler deploy
```

## ج) إيه اللي لسه ناقص في الكود للنشر على Cloudflare

1. **`lib/db.ts`** لازم يبقى غير متزامن فوق D1: كل `all/one/run` تصبح `await`، والنداءات في 21 ملف تتحدث (القائمة كاملة في `docs/cloudflare-port.md`).
2. **`lib/password.ts`** → النسخة الجاهزة `lib/password-webcrypto.ts` (PBKDF2 بـWebCrypto) وتحديث 4 أَكشنات (تسجيل/دخول/تغيير/استعادة).
3. **`lib/secrets.ts`** (تشفير مفتاح المزود) → نسخة async بـ`crypto.subtle`.
4. **إعداد vinext/OpenNext** في `wrangler.toml` + سكربت البناء.

**الجاهز بالفعل:** `db/schema.sql` (27 جدول، مُختبر على D1 محلي)، `db/seed.sql` (مُختبر، 0 أخطاء)، `lib/db/d1-driver.ts`، `lib/password-webcrypto.ts`، `.github/workflows/deploy-cloudflare.yml`.

**الخلاصة بصراحة:** الزيب ده ينشر نسخة **كاملة الوظائف على جهازك**، لكن **مش هتشتغل على Workers** قبل بنود (ج). لو عايز Cloudflare، محتاج جولة عمل واحدة على التحويل + اختبار.
