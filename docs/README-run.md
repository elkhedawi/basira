# بَصيرة | BASIRA — تشغيل محلي

## المتطلبات
Node.js 22.5+ (يحتاج `node:sqlite`). لا يحتاج أي خدمة خارجية للتشغيل المحلي.

## التشغيل
```bash
npm install
npm run build
npm start        # http://127.0.0.1:3000
```

## متغيرات البيئة (`.env.local`)
| المتغير | الغرض |
|---|---|
| `BASIRA_SESSION_SECRET` | مفتاح توقيع/تجزئة الجلسات |
| `BASIRA_SEED_ADMIN_EMAIL` / `BASIRA_SEED_ADMIN_PASSWORD` | حساب العرض الإداري (يُنشأ مرة واحدة عند أول تشغيل) |
| `BASIRA_DB_PATH` | مسار قاعدة SQLite (افتراضي `data/basira.db`) |
| `BASIRA_DEMO` | `off` لإيقاف وضع القراءة فقط |
| `AI_API_KEY` | مفتاح مزود الذكاء الاصطناعي (سيرفر فقط، لا يوضع في أي `NEXT_PUBLIC_*`) |
| `AI_BASE_URL` | نقطة نهاية متوافقة مع Chat Completions (مثال Gemini: `https://generativelanguage.googleapis.com/v1beta/openai`) |
| `AI_MODEL` | اسم الموديل |

## بنية المشروع
```
app/            صفحات App Router + server actions + /api/assistant
components/     مكوّنات الواجهة (RTL، وضع ليلي)
lib/            db.ts (SQLite + schema + seed)، auth.ts، ai.ts، demo.ts
data/           ملف قاعدة البيانات (غير مُتتبَّع في git)
scripts/        ai-smoke.mjs (اختبار المزود)، shots*.mjs (صور الشاشات)
docs/           التشغيل والنشر
```

## وضع العرض (read-only)
مفعّل افتراضيًا: شريط ثابت + حارس على السيرفر في كل Server Action وفي `/api/assistant`.
يفتح الكتابة بـ`BASIRA_DEMO=off`.

## حساب العرض
`admin@basira.local` وكلمة المرور في `.env.local` (تُنشأ محليًا فقط، وليست سرًا حقيقيًا).

## ما لا يعمل بدون خدمة خارجية
- ردود المساعد الذكي (مفتاح مزود).
- تحقق البريد وإرسال روابط الاستعادة (SMTP).
- الاشتراكات المدفوعة (بوابة دفع).
- رفع الملفات والصور (تخزين كائنات).
- تصدير PDF (يحتاج خدمة طباعة على السيرفر).
