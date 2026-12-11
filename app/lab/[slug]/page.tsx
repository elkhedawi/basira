import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { enrollChallenge, toggleChallengeDay, saveAssessment } from "@/app/actions/user";

export const dynamic = "force-dynamic";

export default async function ChallengePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = await one<{ id: string; slug: string; title: string; goal: string; days: number; category: string; tasks: string; pre_questions: string }>(
    "SELECT * FROM challenges WHERE slug = ?", slug
  );
  if (!c) notFound();
  const user = await currentUser();
  const e = user
    ? await one<{ id: string; done_days: string; pre_score: number | null; post_score: number | null }>(
        "SELECT id,done_days,pre_score,post_score FROM enrollments WHERE user_id = ? AND challenge_id = ?", user.id, c!.id
      )
    : null;

  const tasks = JSON.parse(c!.tasks) as string[];
  const questions = JSON.parse(c!.pre_questions) as string[];
  const doneDays: number[] = e ? JSON.parse(e.done_days || "[]") : [];
  const pct = Math.round((doneDays.length / c!.days) * 100);

  return (
    <div className="wrap max-w-3xl py-10">
      <Link href="/lab" className="muted text-xs underline">← المختبر الواقعي</Link>
      <div className="mt-3 flex items-center gap-2">
        <span className="chip">{c!.days} يومًا</span>
        <span className="muted text-xs">{c!.category}</span>
      </div>
      <h1 className="mt-2 font-kufi text-2xl font-bold">{c!.title}</h1>
      <p className="muted mt-2 text-sm">{c!.goal}</p>

      {!user ? (
        <div className="mt-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          <Link href={`/login?next=/lab/${slug}`} className="underline">سجّل الدخول</Link> لتتابع تقدمك اليومي.
        </div>
      ) : !e ? (
        <form action={enrollChallenge} className="mt-4">
          <input type="hidden" name="challenge_id" value={c!.id} />
          <input type="hidden" name="slug" value={c!.slug} />
          <button type="submit" className="btn btn-primary" disabled={DEMO_READ_ONLY}>الانضمام مغلق في نسخة العرض</button>
        </form>
      ) : (
        <div className="card mt-4 p-5">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">تقدمك</span>
            <span className="muted">{doneDays.length} من {c!.days} يوم ({pct}%)</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
            <div className="h-full" style={{ width: `${pct}%`, background: "var(--gold)" }} />
          </div>
        </div>
      )}

      <section className="card mt-6 p-6">
        <h2 className="font-kufi text-lg font-bold">المهام اليومية</h2>
        <div className="mt-3 space-y-2">
          {tasks.map((t, i) => {
            const day = i + 1;
            const done = doneDays.includes(day);
            return (
              <div key={i} className="flex items-center gap-3 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                <span className="muted w-14 text-xs">يوم {day}</span>
                <span className={`flex-1 text-[13px] ${done ? "line-through muted" : ""}`}>{t}</span>
                {e ? (
                  <form action={toggleChallengeDay}>
                    <input type="hidden" name="enrollment_id" value={e.id} />
                    <input type="hidden" name="day" value={day} />
                    <input type="hidden" name="slug" value={c!.slug} />
                    <button type="submit" className="btn btn-sm" style={{ background: done ? "var(--gold)" : "transparent", border: "1px solid var(--border)", color: done ? "#171104" : "var(--text)" }}>
                      {done ? "✓" : "سجّل"}
                    </button>
                  </form>
                ) : null}
              </div>
            );
          })}
        </div>
        <p className="muted mt-3 text-[12px]">المهام اليومية لبقية المدة تتكرر أسبوعيًا حسب الخطة؛ سجّل فقط ما أنجزته فعلًا.</p>
      </section>

      {e ? (
        <section className="card mt-4 p-6">
          <h2 className="font-kufi text-lg font-bold">تقييم قبل وبعد</h2>
          <p className="muted mt-1 text-xs">قيّم نفسك من ١ (ضعيف) إلى ٥ (قوي) في كل بند.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <form action={saveAssessment} className="space-y-2">
              <input type="hidden" name="enrollment_id" value={e.id} />
              <input type="hidden" name="slug" value={c!.slug} />
              <input type="hidden" name="phase" value="pre" />
              {questions.map((q, i) => (
                <div key={i}>
                  <label className="label text-[12px]" htmlFor={`pre${i}`}>{q}</label>
                  <input id={`pre${i}`} name={`q${i}`} type="number" min={1} max={5} defaultValue={3} className="field w-20" />
                </div>
              ))}
              <div>
                <label className="label text-[12px]" htmlFor="prescore">الدرجة الإجمالية قبل</label>
                <input id="prescore" name="score" type="number" min={1} max={5} defaultValue={e.pre_score ?? 3} className="field w-20" />
              </div>
              <button type="submit" className="btn btn-ghost btn-sm">حفظ تقييم ما قبل</button>
              {e.pre_score ? <p className="muted text-xs">محفوظ: {e.pre_score}/5</p> : null}
            </form>

            <form action={saveAssessment} className="space-y-2">
              <input type="hidden" name="enrollment_id" value={e.id} />
              <input type="hidden" name="slug" value={c!.slug} />
              <input type="hidden" name="phase" value="post" />
              <div>
                <label className="label text-[12px]" htmlFor="postscore">الدرجة الإجمالية بعد</label>
                <input id="postscore" name="score" type="number" min={1} max={5} defaultValue={e.post_score ?? 3} className="field w-20" />
              </div>
              <button type="submit" className="btn btn-ghost btn-sm">حفظ تقييم ما بعد</button>
              {e.post_score ? <p className="muted text-xs">محفوظ: {e.post_score}/5</p> : null}
              {e.pre_score && e.post_score ? (
                <p className="text-[13px]">
                  الفرق: <strong>{e.post_score - e.pre_score > 0 ? "+" : ""}{e.post_score - e.pre_score}</strong> نقطة
                </p>
              ) : null}
            </form>
          </div>
        </section>
      ) : null}
    </div>
  );
}
