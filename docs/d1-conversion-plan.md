# خطة تحويل طبقة البيانات إلى D1 (تنفيذ يدوي مرتّب)

الهدف: `lib/db.ts` غير متزامن فوق D1، بدون كسر الوظائف. الترتيب إلزامي — لا تنتقل لملف قبل نجاح `npx tsc --noEmit`.

## ١) lib/db.ts (تم جزئيًا)
- الواجهة الجديدة موجودة: `Executor` + `setExecutor()` + `all/one/run/setting/setSetting/audit` كلها `async`.
- المتبقي: عند الإقلاع على Workers استدعِ `setExecutor(createD1(env.DB))` من نقطة دخول العامل.

## ٢) lib/secrets.ts
- `setSecret/getSecret/clearSecret/secretUpdatedAt` → `async`، والتشفير عبر `crypto.subtle` (AES-GCM) بدل `node:crypto`.
- تأكد أن `getSecret` ترمي/ترجع null عند غياب المفتاح الرئيسي.

## ٣) lib/ai.ts
- `aiKey()` و`aiKeySource()` و`aiConfig()` → `async` (تعتمد على `setting` و`getSecret`).
- `chatComplete` يستخدم `await aiKey()`.

## ٤) lib/auth.ts
- `createSession/destroySession/currentUser` تستخدم `await run/one` (معظمها async بالفعل).

## ٥) ملفات الصفحات والأَكشنات (٢١ ملفًا)
القاعدة: كل نداء `all/one/run/setting/setSetting/audit` يُسبق بـ`await`، و**داخل JSX** لا تُكتب `await` مباشرة في سلسلة؛ احسب القيمة أولًا:
```tsx
const rows = await all<Row>("SELECT ...");
...
{rows.map((r) => ...)}
```
الملفات: `app/page.tsx`, `app/admin/page.tsx`, `app/dashboard/page.tsx`, `app/community/page.tsx`, `app/community/[id]/page.tsx`, `app/awareness/page.tsx`, `app/awareness/[slug]/page.tsx`, `app/islam/page.tsx`, `app/sources/page.tsx`, `app/lab/page.tsx`, `app/lab/[slug]/page.tsx`, `app/critical-thinking/page.tsx`, `app/critical-thinking/[slug]/page.tsx`, `app/search/page.tsx`, `app/assistant/page.tsx`, `app/assistant/[id]/page.tsx`, `app/analyzer/[id]/page.tsx`, `app/decisions/[id]/page.tsx`, `app/media-lab/page.tsx`, `app/self-awareness/page.tsx`, `app/actions/*.ts`, `app/api/assistant/route.ts`.

## ٦) التحقق
1. `npx tsc --noEmit` = صفر أخطاء.
2. `npm run build` ينجح.
3. `BASIRA_DEMO=off npm start` ثم `node scripts/e2e.mjs` (تسجيل، طابور، إفصاح، 403، ملف شخصي).
4. D1 محلي: `npx wrangler d1 execute basira --local --file=db/schema.sql` ثم `--file=db/seed.sql` (تم التحقق: 27 جدولًا، 0 أخطاء).

## ملاحظة من محاولة آلية فاشلة
جرّبت استبدالًا آليًا بـregex لـ178 موضعًا: أنتج أقواسًا مكسورة في JSX (`await all(...).map(...)`). الدرس: لا تستخدم regex على سلاسل JSX؛ عدّل كل ملف يدويًا مع `tsc` كمرشد.
