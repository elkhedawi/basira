import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all, one } from "@/lib/db";
import { requireUser, ROLE_LABELS } from "@/lib/auth";
import { addGoal, addHabit, checkHabit, toggleGoal, deleteGoal, toggleSave } from "@/app/actions/user";
import { updateProfileAction, changePasswordAction, revokeSessionsAction } from "@/app/actions/auth";
import { SectionHead, Stat, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "لوحتي" };

type Goal = { id: string; title: string; target_date: string | null; done: number };
type Habit = { id: string; title: string; streak: number };
type Enrollment = { id: string; done_days: string; challenge_id: string; title: string; days: number; slug: string; pre_score: number | null; post_score: number | null };
type Conversation = { id: string; title: string; mode: string; updated_at: string; msgs: number };
type Saved = { id: string; title: string; href: string; item_type: string };
type Awareness = { question: string; title: string; slug: string };

const TABS = [
  { id: "overview", label: "نظرة عامة" },
  { id: "profile", label: "ملفي الشخصي" },
];

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; saved?: string; error?: string; denied?: string }>;
}) {
  const sp = await searchParams;
  const user = await requireUser("/dashboard");
  const tab = sp.tab === "profile" ? "profile" : "overview";

  const today = new Date().toISOString().slice(0, 10);
  const goals = await all<Goal>("SELECT id,title,target_date,done FROM goals WHERE user_id = ? ORDER BY done, created_at DESC", user.id);
  const habits = await all<Habit>(
    "SELECT h.id, h.title, (SELECT COUNT(*) FROM habit_logs l WHERE l.habit_id = h.id) AS streak FROM habits h WHERE h.user_id = ? ORDER BY h.created_at",
    user.id
  );
  const todayLogs = (await all<{ habit_id: string }>("SELECT habit_id FROM habit_logs WHERE user_id = ? AND day = ?", user.id, today)).map((r) => r.habit_id);
  const enrollments = await all<Enrollment>(
    "SELECT e.id, e.done_days, e.challenge_id, c.title, c.days, c.slug, e.pre_score, e.post_score FROM enrollments e JOIN challenges c ON c.id = e.challenge_id WHERE e.user_id = ? ORDER BY e.started_at DESC",
    user.id
  );
  const conversations = await all<Conversation>(
    "SELECT c.id, c.title, c.mode, c.updated_at, (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) AS msgs FROM conversations c WHERE c.user_id = ? ORDER BY c.updated_at DESC LIMIT 4",
    user.id
  );
  const saved = await all<Saved>("SELECT id,title,href,item_type FROM saved_items WHERE user_id = ? ORDER BY created_at DESC LIMIT 6", user.id);
  const dayCard = await one<Awareness>("SELECT question,title,slug FROM awareness ORDER BY published_at DESC LIMIT 1");
  const quizAvg = await one<{ avg: number | null; c: number }>("SELECT AVG(CAST(score AS REAL)/total) * 100 AS avg, COUNT(*) c FROM quiz_attempts WHERE user_id = ?", user.id);

  const doneGoals = goals.filter((g) => g.done).length;
  const activeDays = enrollments.reduce((acc, e) => acc + JSON.parse(e.done_days || "[]").length, 0);

  const dateLabel = new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "صباح الوعي" : hour < 18 ? "مساء الوعي" : "مساء الوعي";

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow">لوحة المستخدم</div>
          <h1 className="mt-1 font-kufi text-2xl font-bold sm:text-3xl">{greeting}، {user.name}</h1>
          <p className="muted mt-1 text-sm">{dateLabel} · {ROLE_LABELS[user.role] ?? user.role}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/assistant" className="btn btn-primary btn-sm">اسأل المساعد</Link>
          <Link href="/awareness" className="btn btn-ghost btn-sm">دقيقة وعي</Link>
        </div>
      </div>

      <div className="mt-6 flex gap-1 border-b" style={{ borderColor: "var(--border)" }}>
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/dashboard?tab=${t.id}`}
            className="nav-link rounded-b-none"
            style={tab === t.id ? { color: "var(--text)", borderBottom: "2px solid var(--gold)" } : undefined}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {sp.denied ? (
        <div className="mt-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>
          هذه الصفحة تحتاج صلاحية أعلى من صلاحيتك الحالية.
        </div>
      ) : null}

      {tab === "overview" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div className="grid gap-3 sm:grid-cols-4">
              <Stat label="أهداف مكتملة" value={<span dir="ltr">{`${doneGoals}/${goals.length}`}</span>} />
              <Stat label="عادات اليوم" value={<span dir="ltr">{`${todayLogs.length}/${habits.length}`}</span>} />
              <Stat label="أيام تحديات" value={activeDays} />
              <Stat label="متوسط الاختبارات" value={quizAvg?.c ? `${Math.round(quizAvg.avg ?? 0)}%` : "—"} hint={quizAvg?.c ? `${quizAvg.c} محاولة` : "لم تجرب بعد"} />
            </div>

            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-kufi text-lg font-bold">سؤال اليوم</h2>
                <Link href="/awareness" className="muted text-xs underline">كل البطاقات</Link>
              </div>
              <p className="mt-3 text-[15px] leading-loose">{dayCard?.question}</p>
              <div className="muted mt-2 text-xs">من بطاقة: {dayCard?.title}</div>
            </section>

            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-kufi text-lg font-bold">أهدافي الحالية</h2>
                <span className="muted text-xs">{goals.length} هدف</span>
              </div>
              <div className="mt-4 space-y-2">
                {goals.length === 0 ? <Empty>لا أهداف بعد. أضف هدفًا واحدًا صغيرًا وقابلًا للقياس.</Empty> : null}
                {goals.map((g) => (
                  <div key={g.id} className="flex items-center gap-3 rounded-xl px-3 py-2" style={{ background: "var(--surface-2)" }}>
                    <form action={toggleGoal}>
                      <input type="hidden" name="id" value={g.id} />
                      <button type="submit" disabled={DEMO_READ_ONLY} aria-label={g.done ? "إلغاء الإنجاز" : "تحديد كمنجز"}
                        className="flex h-6 w-6 items-center justify-center rounded-md border text-xs"
                        style={{ borderColor: g.done ? "var(--gold)" : "var(--border)", background: g.done ? "var(--gold)" : "transparent", color: "#171104" }}>
                        {g.done ? "✓" : ""}
                      </button>
                    </form>
                    <span className={`flex-1 text-sm ${g.done ? "line-through muted" : ""}`}>{g.title}</span>
                    <form action={deleteGoal}>
                      <input type="hidden" name="id" value={g.id} />
                      <button type="submit" disabled={DEMO_READ_ONLY} className="muted text-xs" aria-label="حذف">حذف</button>
                    </form>
                  </div>
                ))}
              </div>
              <form action={addGoal} className="mt-4 flex flex-wrap gap-2">
                <input name="title" className="field flex-1" placeholder="هدف جديد…" required minLength={2} />
                <input name="target_date" type="date" className="field w-auto" aria-label="تاريخ مستهدف" />
                <button type="submit" disabled={DEMO_READ_ONLY} className="btn btn-primary btn-sm">إضافة</button>
              </form>
            </section>

            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-kufi text-lg font-bold">عاداتي</h2>
                <span className="muted text-xs">تسجيل اليوم بنقرة</span>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {habits.length === 0 ? <Empty>لا عادات بعد. ابدأ بعادة واحدة صغيرة.</Empty> : null}
                {habits.map((h) => {
                  const done = todayLogs.includes(h.id);
                  return (
                    <form key={h.id} action={checkHabit} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2" style={{ background: "var(--surface-2)" }}>
                      <input type="hidden" name="habit_id" value={h.id} />
                      <div>
                        <div className="text-sm font-semibold">{h.title}</div>
                        <div className="muted text-xs">سلسلة: {h.streak} يوم</div>
                      </div>
                      <button type="submit" disabled={DEMO_READ_ONLY} className="btn btn-sm" style={{ background: done ? "var(--gold)" : "transparent", border: "1px solid var(--border)", color: done ? "#171104" : "var(--text)" }}>
                        {done ? "تم اليوم ✓" : "سجّل"}
                      </button>
                    </form>
                  );
                })}
              </div>
              <form action={addHabit} className="mt-4 flex gap-2">
                <input name="title" className="field flex-1" placeholder="عادة جديدة…" required minLength={2} />
                <button type="submit" disabled={DEMO_READ_ONLY} className="btn btn-ghost btn-sm">إضافة</button>
              </form>
            </section>

            <section className="card p-6">
              <div className="flex items-center justify-between">
                <h2 className="font-kufi text-lg font-bold">تحدياتي النشطة</h2>
                <Link href="/lab" className="muted text-xs underline">المختبر الواقعي</Link>
              </div>
              <div className="mt-4 space-y-4">
                {enrollments.length === 0 ? <Empty>لم تنضم لتحدٍّ بعد. سبعة تحديات تبدأ بمهمة واحدة اليوم.</Empty> : null}
                {enrollments.map((e) => {
                  const done = JSON.parse(e.done_days || "[]").length;
                  const pct = Math.round((done / e.days) * 100);
                  return (
                    <div key={e.id}>
                      <div className="flex items-center justify-between text-sm">
                        <Link href={`/lab/${e.slug}`} className="font-semibold">{e.title}</Link>
                        <span className="muted text-xs">{done}/{e.days} يوم</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                        <div className="h-full" style={{ width: `${pct}%`, background: "var(--gold)" }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <div className="space-y-6">
            <section className="card p-6">
              <h2 className="font-kufi text-lg font-bold">آخر المحادثات</h2>
              <div className="mt-3 space-y-2">
                {conversations.length === 0 ? <Empty>لا محادثات بعد.</Empty> : null}
                {conversations.map((c) => (
                  <Link key={c.id} href={`/assistant/${c.id}`} className="block rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface-2)" }}>
                    <div className="font-semibold">{c.title}</div>
                    <div className="muted text-xs">{c.msgs} رسالة · {c.mode}</div>
                  </Link>
                ))}
              </div>
              <Link href="/assistant" className="btn btn-ghost btn-sm mt-3 w-full">محادثة جديدة</Link>
            </section>

            <section className="card p-6">
              <h2 className="font-kufi text-lg font-bold">المحتوى المحفوظ</h2>
              <div className="mt-3 space-y-2">
                {saved.length === 0 ? <Empty>لا شيء محفوظ بعد.</Empty> : null}
                {saved.map((s) => (
                  <div key={s.id} className="flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm" style={{ background: "var(--surface-2)" }}>
                    <Link href={s.href} className="flex-1">{s.title}</Link>
                    <form action={toggleSave}>
                      <input type="hidden" name="item_type" value={s.item_type} />
                      <input type="hidden" name="item_id" value={s.id} />
                      <input type="hidden" name="title" value={s.title} />
                      <input type="hidden" name="href" value={s.href} />
                      <button type="submit" className="muted text-xs">إزالة</button>
                    </form>
                  </div>
                ))}
              </div>
            </section>

            <section className="card p-6">
              <h2 className="font-kufi text-lg font-bold">اختصارات</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                {[
                  ["/analyzer", "محلل المواقف"],
                  ["/decisions", "ميزان القرارات"],
                  ["/community", "المجتمع"],
                  ["/critical-thinking", "التفكير النقدي"],
                  ["/islam", "الدين والحياة"],
                  ["/media-lab", "مختبر الميديا"],
                  ["/self-awareness", "فهم النفس"],
                  ["/search", "البحث الشامل"],
                ].map(([href, label]) => (
                  <Link key={href} href={href} className="rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>{label}</Link>
                ))}
              </div>
            </section>
          </div>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="card p-6">
            <h2 className="font-kufi text-lg font-bold">بياناتي</h2>
            {sp.saved ? <div className="muted mt-2 text-xs">تم الحفظ.</div> : null}
            {sp.error ? <div className="mt-2 rounded-lg px-3 py-2 text-xs" style={{ background: "var(--gold-soft)" }}>{sp.error}</div> : null}
            <form action={updateProfileAction} className="mt-4 space-y-4">
              <div>
                <label className="label" htmlFor="name">الاسم</label>
                <input id="name" name="name" defaultValue={user.name} className="field" required minLength={2} />
              </div>
              <div>
                <label className="label" htmlFor="email">البريد (لا يمكن تغييره هنا)</label>
                <input id="email" value={user.email} className="field" disabled dir="ltr" />
              </div>
              <div>
                <label className="label" htmlFor="interests">اهتماماتك (تفصل بينها فاصلة)</label>
                <input id="interests" name="interests" defaultValue={user.interests ?? ""} className="field" placeholder="التفكير النقدي، القرآن، العادات" />
                <p className="muted mt-1 text-xs">تُستخدم لتخصيص لوحة التحكم والمحتوى المقترح.</p>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">حفظ التغييرات</button>
            </form>
          </section>

          <div className="space-y-6">
            <section className="card p-6">
              <h2 className="font-kufi text-lg font-bold">تغيير كلمة المرور</h2>
              <form action={changePasswordAction} className="mt-4 space-y-3">
                <input name="current" type="password" className="field" placeholder="كلمة المرور الحالية" required />
                <input name="password" type="password" className="field" placeholder="كلمة المرور الجديدة (٨+)" required minLength={8} />
                <button type="submit" className="btn btn-ghost btn-sm">تغيير</button>
              </form>
            </section>

            <section className="card p-6">
              <h2 className="font-kufi text-lg font-bold">الخصوصية والجلسات</h2>
              <p className="muted mt-2 text-[13px]">إنهاء كل الجلسات يسجّل خروجك من كل الأجهزة.</p>
              <form action={revokeSessionsAction} className="mt-3">
                <button type="submit" className="btn btn-ghost btn-sm">إنهاء كل الجلسات</button>
              </form>
              <div className="mt-4 border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <p className="muted text-[13px]">حذف الحساب يحذف بياناتك ومحادثاتك نهائيًا.</p>
                <Link href="/privacy" className="muted mt-2 block text-xs underline">سياسة الخصوصية</Link>
              </div>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
