import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { notFound } from "next/navigation";
import { all, one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { saveQuizAttempt } from "@/app/actions/user";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ score?: string; total?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const user = await currentUser();
  const lesson = await one<{ id: string; slug: string; title: string; track: string; level: number; summary: string; body: string; exercise: string; quiz: string; refs: string }>(
    "SELECT * FROM lessons WHERE slug = ?", slug
  );
  if (!lesson) notFound();

  const quiz = JSON.parse(lesson!.quiz) as { q: string; options: string[]; answer: number; why: string }[];
  const refs = JSON.parse(lesson!.refs) as string[];
  const attempts = user
    ? await all<{ score: number; total: number; created_at: string }>(
        "SELECT score,total,created_at FROM quiz_attempts WHERE user_id = ? AND lesson_id = ? ORDER BY created_at DESC LIMIT 3", user.id, lesson!.id
      )
    : [];

  return (
    <div className="wrap max-w-3xl py-10">
      <Link href="/critical-thinking" className="muted text-xs underline">← كل الدروس</Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="chip">{lesson!.track}</span>
        <span className="muted text-xs">مستوى {lesson!.level}</span>
      </div>
      <h1 className="mt-2 font-kufi text-2xl font-bold sm:text-3xl">{lesson!.title}</h1>
      <p className="muted mt-2 text-sm">{lesson!.summary}</p>

      <article className="card mt-6 p-6">
        <div className="prose-ar text-[15px] leading-loose">
          {lesson!.body.split("\n\n").map((p, i) => <p key={i}>{p}</p>)}
        </div>
        <div className="mt-5 rounded-xl p-4 text-[13px]" style={{ background: "var(--surface-2)" }}>
          <strong>تمرين: </strong>{lesson!.exercise}
        </div>
      </article>

      {sp.score ? (
        <div className="mt-4 rounded-xl p-4 text-sm" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          نتيجتك: {sp.score} من {sp.total}. راجع التفسير أسفل كل سؤال.
        </div>
      ) : null}

      <section className="mt-6">
        <h2 className="font-kufi text-lg font-bold">اختبار الدرس</h2>
        <form action={saveQuizAttempt} className="mt-3 space-y-4">
          <input type="hidden" name="slug" value={lesson!.slug} />
          {quiz.map((q, qi) => (
            <fieldset key={qi} className="card p-5">
              <legend className="px-1 text-sm font-semibold">{qi + 1}. {q.q}</legend>
              <div className="mt-2 space-y-1.5">
                {q.options.map((o, oi) => (
                  <label key={oi} className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-sm hover:opacity-90" style={{ background: "var(--surface-2)" }}>
                    <input type="radio" name={`q${qi}`} value={oi} required />
                    {o}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <button type="submit" className="btn btn-primary" disabled={DEMO_READ_ONLY}>صحّح الاختبار</button>
          {!user ? <p className="muted text-xs">تحتاج حسابًا لحفظ النتيجة.</p> : null}
        </form>
      </section>

      <section className="card mt-6 p-6">
        <h2 className="font-kufi font-bold">المراجع</h2>
        <ul className="muted mt-2 space-y-1 text-[13px]">
          {refs.map((r) => <li key={r}>◆ {r}</li>)}
        </ul>
      </section>

      {user ? (
        <section className="card mt-4 p-6">
          <h2 className="font-kufi font-bold">محاولاتك</h2>
          {attempts.length === 0 ? <p className="muted mt-2 text-sm">لا محاولات بعد.</p> : null}
          <ul className="mt-2 space-y-1 text-sm">
            {attempts.map((a, i) => (
              <li key={i} className="muted">{a.score}/{a.total} — {new Date(a.created_at).toLocaleDateString("ar-EG")}</li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
