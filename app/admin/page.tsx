import Link from "next/link";
import { all, one, setting } from "@/lib/db";
import { requireRole, ROLE_LABELS } from "@/lib/auth";
import { setUserRole, createAwareness, deleteAwareness, moderatePost, resolveReport, setAiSettings, saveAiKey, clearAiKey } from "@/app/actions/tools";
import { aiConfig, aiKeySource } from "@/lib/ai";
import { secretUpdatedAt } from "@/lib/secrets";
import { Stat, Empty } from "@/components/ui";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة الإدارة" };

const TABS = [
  { id: "overview", label: "نظرة عامة" },
  { id: "users", label: "المستخدمون والصلاحيات" },
  { id: "content", label: "المحتوى" },
  { id: "community", label: "المجتمع والبلاغات" },
  { id: "ai", label: "مزود الذكاء الاصطناعي" },
  { id: "key", label: "مفتاح المزود" },
  { id: "security", label: "سجل الأمان" },
];

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; saved?: string; error?: string; reset?: string }>;
}) {
  const sp = await searchParams;
  const admin = await requireRole(["admin", "moderator", "editor"]);
  const tab = TABS.some((t) => t.id === sp.tab) ? sp.tab! : "overview";
  const cfg = await aiConfig();

  const counts = {
    users: (await one<{ c: number }>("SELECT COUNT(*) c FROM users"))!.c,
    posts: (await one<{ c: number }>("SELECT COUNT(*) c FROM posts"))!.c,
    openReports: (await one<{ c: number }>("SELECT COUNT(*) c FROM reports WHERE status='open'"))!.c,
    awareness: (await one<{ c: number }>("SELECT COUNT(*) c FROM awareness"))!.c,
    conversations: (await one<{ c: number }>("SELECT COUNT(*) c FROM conversations"))!.c,
    messages: (await one<{ c: number }>("SELECT COUNT(*) c FROM messages"))!.c,
  };

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="eyebrow">لوحة الإدارة</div>
          <h1 className="mt-1 font-kufi text-2xl font-bold sm:text-3xl">إدارة منصة بَصيرة</h1>
          <p className="muted mt-1 text-sm">صلاحيتك: {ROLE_LABELS[admin.role] ?? admin.role} · {admin.email}</p>
        </div>
        <Link href="/dashboard" className="btn btn-ghost btn-sm">لوحة المستخدم</Link>
      </div>

      <div className="mt-6 flex flex-wrap gap-1 border-b" style={{ borderColor: "var(--border)" }}>
        {TABS.map((t) => (
          <Link key={t.id} href={`/admin?tab=${t.id}`} className="nav-link" style={tab === t.id ? { color: "var(--text)", borderBottom: "2px solid var(--gold)" } : undefined}>
            {t.label}
          </Link>
        ))}
      </div>

      {sp.error ? <div className="mt-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>{sp.error}</div> : null}
      {sp.saved ? <div className="mt-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>تم الحفظ.</div> : null}
      {sp.reset ? (
        <div className="mt-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          رابط استعادة مؤقت: <code dir="ltr">/reset/{sp.reset}</code> — سلّمه للمستخدم، صالح ٢٤ ساعة.
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="mt-6 grid gap-4">
          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <Stat label="مستخدمون" value={counts.users} />
            <Stat label="مشاركات" value={counts.posts} />
            <Stat label="بلاغات مفتوحة" value={counts.openReports} />
            <Stat label="بطاقات وعي" value={counts.awareness} />
            <Stat label="محادثات" value={counts.conversations} />
            <Stat label="رسائل" value={counts.messages} />
          </div>
          <div className="card p-6">
            <h2 className="font-kufi font-bold">حالة الأنظمة</h2>
            <table className="table-basic mt-3">
              <tbody>
                <tr><td>قاعدة البيانات</td><td className="muted">SQLite محلية (data/basira.db) — جاهزة للترحيل إلى PostgreSQL</td></tr>
                <tr><td>مزود الذكاء الاصطناعي</td><td className="muted">{cfg.configured ? `مربوط: ${cfg.provider} / ${cfg.model}` : "غير مربوط — يحتاج AI_API_KEY في بيئة الخادم"}</td></tr>
                <tr><td>بريد التحقق والاستعادة</td><td className="muted">غير مربوط — يحتاج مزود SMTP</td></tr>
                <tr><td>بوابة الدفع</td><td className="muted">غير مربوطة — لا اشتراكات مدفوعة بعد</td></tr>
                <tr><td>رفع الملفات</td><td className="muted">غير مربوط — يحتاج تخزين كائنات (S3 أو ما يعادله)</td></tr>
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "users" ? (
        <div className="mt-6 card overflow-x-auto">
          <table className="table-basic">
            <thead>
              <tr><th>الاسم</th><th>البريد</th><th>الصلاحية</th><th>آخر دخول</th><th>تغيير</th></tr>
            </thead>
            <tbody>
              {(await all<{ id: string; name: string; email: string; role: string; last_login_at: string | null }>("SELECT id,name,email,role,last_login_at FROM users ORDER BY created_at ASC")).map((u) => (
                <tr key={u.id}>
                  <td className="font-semibold">{u.name}</td>
                  <td className="muted" dir="ltr">{u.email}</td>
                  <td>{ROLE_LABELS[u.role] ?? u.role}</td>
                  <td className="muted text-xs">{u.last_login_at ? timeAgo(u.last_login_at) : "—"}</td>
                  <td>
                    <form action={setUserRole} className="flex items-center gap-2">
                      <input type="hidden" name="user_id" value={u.id} />
                      <select name="role" defaultValue={u.role} className="field w-auto py-1 text-xs">
                        {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                      <button type="submit" className="btn btn-ghost btn-sm">حفظ</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {tab === "content" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="card overflow-x-auto">
            <table className="table-basic">
              <thead><tr><th>العنوان</th><th>التصنيف</th><th>المصدر</th><th>حذف</th></tr></thead>
              <tbody>
                {(await all<{ id: string; title: string; category: string; source_name: string }>("SELECT id,title,category,source_name FROM awareness ORDER BY published_at DESC")).map((a) => (
                  <tr key={a.id}>
                    <td className="font-semibold">{a.title}</td>
                    <td className="muted">{a.category}</td>
                    <td className="muted text-xs">{a.source_name}</td>
                    <td>
                      <form action={deleteAwareness}>
                        <input type="hidden" name="id" value={a.id} />
                        <button type="submit" className="muted text-xs underline">حذف</button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <form action={createAwareness} className="card space-y-3 p-5">
            <h2 className="font-kufi font-bold">إضافة بطاقة وعي</h2>
            <input name="title" required className="field" placeholder="العنوان" />
            <input name="category" className="field" placeholder="التصنيف" defaultValue="وعي" />
            <textarea name="summary" rows={2} className="field" placeholder="ملخص قصير" />
            <textarea name="fact" rows={3} required className="field" placeholder="المعلومة الموثقة" />
            <input name="question" className="field" placeholder="سؤال للتفكير" />
            <input name="action" className="field" placeholder="تطبيق عملي" />
            <input name="source_name" required className="field" placeholder="اسم المصدر (إلزامي)" />
            <input name="source_ref" className="field" placeholder="المرجع/السنة" />
            <input name="source_url" className="field" placeholder="رابط المصدر (اختياري)" dir="ltr" />
            <button type="submit" className="btn btn-primary w-full">نشر البطاقة</button>
            <p className="muted text-[11px]">لا يُنشر محتوى بدون مصدر — الحقل إلزامي.</p>
          </form>
        </div>
      ) : null}

      {tab === "community" ? (
        <div className="mt-6 space-y-6">
          <div className="card p-5" style={{ borderColor: "var(--gold)" }}>
            <div className="flex items-center justify-between">
              <h2 className="font-kufi font-bold">طابور المراجعة</h2>
              <span className="chip">{(await all<{ c: number }>("SELECT COUNT(*) c FROM posts WHERE status = 'pending'"))[0].c} بانتظار المراجعة</span>
            </div>
            <div className="mt-3 space-y-2">
              {(await all<{ id: string; title: string; alias: string; category: string; created_at: string }>("SELECT id,title,alias,category,created_at FROM posts WHERE status = 'pending' ORDER BY created_at ASC LIMIT 20")).length === 0 ? <p className="muted text-sm">لا مشاركات بانتظار المراجعة.</p> : null}
              {(await all<{ id: string; title: string; alias: string; category: string; created_at: string }>("SELECT id,title,alias,category,created_at FROM posts WHERE status = 'pending' ORDER BY created_at ASC LIMIT 20")).map((p) => (
                <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                  <div>
                    <Link href={`/community/${p.id}`} className="text-sm font-semibold">{p.title}</Link>
                    <div className="muted text-[11px]">{p.category} · {p.alias} · {timeAgo(p.created_at)}</div>
                  </div>
                  <div className="flex gap-2">
                    <form action={moderatePost}>
                      <input type="hidden" name="post_id" value={p.id} />
                      <input type="hidden" name="status" value="published" />
                      <button type="submit" className="btn btn-primary btn-sm">موافقة ونشر</button>
                    </form>
                    <form action={moderatePost}>
                      <input type="hidden" name="post_id" value={p.id} />
                      <input type="hidden" name="status" value="hidden" />
                      <button type="submit" className="btn btn-ghost btn-sm">رفض</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
          <div className="card p-5">
            <h2 className="font-kufi font-bold">المشاركات</h2>
            <div className="mt-3 space-y-2">
              {(await all<{ id: string; title: string; alias: string; status: string; created_at: string }>("SELECT id,title,alias,status,created_at FROM posts ORDER BY created_at DESC LIMIT 30")).map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                  <div>
                    <Link href={`/community/${p.id}`} className="text-sm font-semibold">{p.title}</Link>
                    <div className="muted text-[11px]">{p.alias} · {p.status === "published" ? "ظاهر" : "مخفي"} · {timeAgo(p.created_at)}</div>
                  </div>
                  <form action={moderatePost}>
                    <input type="hidden" name="post_id" value={p.id} />
                    <input type="hidden" name="status" value={p.status === "published" ? "hidden" : "published"} />
                    <button type="submit" className="btn btn-ghost btn-sm">{p.status === "published" ? "إخفاء" : "إظهار"}</button>
                  </form>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-kufi font-bold">البلاغات</h2>
            <div className="mt-3 space-y-2">
              {(await all<{ id: string; target_type: string; target_id: string; reason: string; status: string; created_at: string }>("SELECT id,target_type,target_id,reason,status,created_at FROM reports ORDER BY created_at DESC LIMIT 30")).length === 0 ? <Empty>لا بلاغات.</Empty> : null}
              {(await all<{ id: string; target_type: string; target_id: string; reason: string; status: string; created_at: string }>("SELECT id,target_type,target_id,reason,status,created_at FROM reports ORDER BY created_at DESC LIMIT 30")).map((r) => (
                <div key={r.id} className="rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{r.reason}</span>
                    <span className="chip">{r.status === "open" ? "مفتوح" : "مغلق"}</span>
                  </div>
                  <div className="muted text-[11px]">{r.target_type} · {timeAgo(r.created_at)}</div>
                  {r.status === "open" ? (
                    <form action={resolveReport} className="mt-2">
                      <input type="hidden" name="report_id" value={r.id} />
                      <input type="hidden" name="status" value="resolved" />
                      <button type="submit" className="btn btn-ghost btn-sm">تمّت المراجعة</button>
                    </form>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
          </div>
        </div>
      ) : null}

      {tab === "ai" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form action={setAiSettings} className="card space-y-3 p-5">
            <h2 className="font-kufi font-bold">إعداد المزود</h2>
            <div>
              <label className="label" htmlFor="provider">المزود</label>
              <select id="provider" name="provider" defaultValue={await setting("ai_provider") || "openai"} className="field">
                <option value="openai">OpenAI (متوافق مع Chat Completions)</option>
                <option value="azure-openai">Azure OpenAI</option>
                <option value="anthropic">Anthropic</option>
                <option value="local">نموذج محلي (Ollama/غيره)</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="model">الموديل</label>
              <input id="model" name="model" defaultValue={await setting("ai_model") || "gpt-4o-mini"} className="field" dir="ltr" />
            </div>
            <button type="submit" className="btn btn-primary w-full">حفظ الإعداد</button>
          </form>

          <div className="card p-5">
            <h2 className="font-kufi font-bold">المفتاح</h2>
            <p className="muted mt-2 text-[13px] leading-relaxed">
              المفتاح لا يُخزَّن في قاعدة البيانات ولا يُعرض في الواجهة. يُقرأ من متغيرات بيئة الخادم فقط:
            </p>
            <pre className="mt-3 overflow-x-auto rounded-lg p-3 text-[12px]" dir="ltr" style={{ background: "var(--surface-2)" }}>{"AI_API_KEY=...\nAI_BASE_URL=https://api.openai.com/v1\nAI_MODEL=gpt-4o-mini"}</pre>
            <p className="mt-3 text-[13px]">
              الحالة الآن: <strong>{cfg.configured ? "مربوط" : "غير مربوط"}</strong>
            </p>
          </div>
        </div>
      ) : null}

      {tab === "key" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <form action={saveAiKey} className="card space-y-3 p-5">
            <h2 className="font-kufi font-bold">حفظ مفتاح المزود (مشفَّر)</h2>
            <p className="muted text-[13px] leading-relaxed">يُشفَّر AES-256-GCM بمفتاح رئيسي في متغيرات بيئة الخادم، ولا يُعرض بعد الحفظ، ولا يظهر في أي سجل.</p>
            <div>
              <label className="label" htmlFor="api_key">المفتاح</label>
              <input id="api_key" name="api_key" type="password" autoComplete="new-password" dir="ltr" className="field" placeholder="الصق المفتاح هنا" required minLength={20} />
            </div>
            <button type="submit" className="btn btn-primary w-full">حفظ المفتاح</button>
          </form>
          <div className="card p-5">
            <h2 className="font-kufi font-bold">الحالة</h2>
            <table className="table-basic mt-2">
              <tbody>
                <tr><td>المصدر</td><td className="muted">{await aiKeySource() === "env" ? "متغير بيئة الخادم" : await aiKeySource() === "database" ? "مخزن مشفَّر في قاعدة البيانات" : "لا يوجد مفتاح"}</td></tr>
                <tr><td>آخر تحديث</td><td className="muted">{await secretUpdatedAt("ai_api_key") ? new Date(await secretUpdatedAt("ai_api_key")!).toLocaleString("ar-EG") : "—"}</td></tr>
                <tr><td>المزود / الموديل</td><td className="muted">{cfg.provider} / {cfg.model}</td></tr>
                <tr><td>جاهزية المساعد</td><td className="muted">{cfg.configured ? "جاهز — يرسل الطلبات إلى المزود" : "غير جاهز"}</td></tr>
              </tbody>
            </table>
            <form action={clearAiKey} className="mt-4">
              <button type="submit" className="btn btn-ghost btn-sm">حذف المفتاح المخزَّن</button>
            </form>
          </div>
        </div>
      ) : null}

      {tab === "security" ? (
        <div className="mt-6 card overflow-x-auto">
          <table className="table-basic">
            <thead><tr><th>الوقت</th><th>الإجراء</th><th>المستخدم</th><th>تفاصيل</th></tr></thead>
            <tbody>
              {(await all<{ id: string; action: string; user_id: string | null; meta: string | null; created_at: string }>("SELECT id,action,user_id,meta,created_at FROM audit_log ORDER BY created_at DESC LIMIT 40")).length === 0 ? (
                <tr><td colSpan={4} className="muted">لا سجلات بعد.</td></tr>
              ) : null}
              {(await all<{ id: string; action: string; user_id: string | null; meta: string | null; created_at: string }>("SELECT id,action,user_id,meta,created_at FROM audit_log ORDER BY created_at DESC LIMIT 40")).map((l) => (
                <tr key={l.id}>
                  <td className="muted text-xs">{new Date(l.created_at).toLocaleString("ar-EG")}</td>
                  <td className="font-semibold">{l.action}</td>
                  <td className="muted text-xs" dir="ltr">{l.user_id ?? "—"}</td>
                  <td className="muted text-xs" dir="ltr">{l.meta ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
