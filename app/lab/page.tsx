import Link from "next/link";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { enrollChallenge } from "@/app/actions/user";
import { SectionHead } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "المختبر الواقعي" };

type Challenge = { id: string; slug: string; title: string; goal: string; days: number; category: string };

export default async function LabPage() {
  const user = await currentUser();
  const challenges = await all<Challenge>("SELECT id,slug,title,goal,days,category FROM challenges ORDER BY days");
  const mine = user
    ? await all<{ challenge_id: string; done_days: string; days: number }>(
        "SELECT e.challenge_id, e.done_days, c.days FROM enrollments e JOIN challenges c ON c.id = e.challenge_id WHERE e.user_id = ?", user.id
      )
    : [];
  const map = new Map(mine.map((m) => [m.challenge_id, m]));

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="المختبر الواقعي"
        title="سبعة تحديات عملية"
        desc="كل تحدي له هدف ومهام يومية وتسجيل إنجاز وتقييم قبل وبعد. لا شعارات — أرقام فقط."
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {challenges.map((c) => {
          const e = map.get(c.id);
          const done = e ? JSON.parse(e.done_days || "[]").length : 0;
          const pct = Math.round((done / c.days) * 100);
          return (
            <article key={c.id} className="card flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="chip">{c.days} يومًا</span>
                <span className="muted text-xs">{c.category}</span>
              </div>
              <h2 className="mt-3 font-kufi text-lg font-bold">{c.title}</h2>
              <p className="muted mt-2 flex-1 text-[13px] leading-relaxed">{c.goal}</p>
              {e ? (
                <div className="mt-4">
                  <div className="h-2 overflow-hidden rounded-full" style={{ background: "var(--surface-2)" }}>
                    <div className="h-full" style={{ width: `${pct}%`, background: "var(--gold)" }} />
                  </div>
                  <div className="muted mt-1 text-[11px]">{done} من {c.days} يوم</div>
                </div>
              ) : null}
              <div className="mt-4 flex gap-2">
                {user && !e ? (
                  <form action={enrollChallenge}>
                    <input type="hidden" name="challenge_id" value={c.id} />
                    <input type="hidden" name="slug" value={c.slug} />
                    <button type="submit" className="btn btn-primary btn-sm">انضم</button>
                  </form>
                ) : null}
                <Link href={`/lab/${c.slug}`} className="btn btn-ghost btn-sm">التفاصيل</Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-kufi text-lg font-bold">كيف تُقاس النتيجة؟</h2>
        <ol className="muted mt-3 space-y-1 text-[13px]">
          <li>١. تقييم قبل البدء (من ١ إلى ٥) لكل سؤال تقييم.</li>
          <li>٢. تسجيل المهام اليومية بإنجاز حقيقي.</li>
          <li>٣. تقييم بعد انتهاء المدة، ثم مقارنة الفرق.</li>
        </ol>
      </div>
    </div>
  );
}
