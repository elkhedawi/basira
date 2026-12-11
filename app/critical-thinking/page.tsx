import Link from "next/link";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { SectionHead } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "التفكير النقدي" };

type Lesson = { id: string; slug: string; title: string; track: string; level: number; summary: string };

export default async function CriticalThinkingPage() {
  const user = await currentUser();
  const lessons = await all<Lesson>("SELECT id,slug,title,track,level,summary FROM lessons ORDER BY level, title");
  const attempts = user
    ? await all<{ lesson_id: string; best: number; total: number }>(
        "SELECT lesson_id, MAX(score) best, total FROM quiz_attempts WHERE user_id = ? GROUP BY lesson_id", user.id
      )
    : [];
  const byLesson = new Map(attempts.map((a) => [a.lesson_id, a]));

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="التفكير النقدي"
        title="أكاديمية تفكير عملية"
        desc="دروس قصيرة، أمثلة من الواقع، وتمرين واختبار لكل درس. النتيجة تُحفظ في لوحتك."
      />

      <div className="grid gap-4 md:grid-cols-2">
        {lessons.map((l) => {
          const a = byLesson.get(l.id);
          return (
            <Link key={l.id} href={`/critical-thinking/${l.slug}`} className="card card-hover flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="chip">{l.track}</span>
                <span className="muted text-xs">مستوى {l.level}</span>
              </div>
              <h2 className="mt-3 font-kufi text-lg font-bold">{l.title}</h2>
              <p className="muted mt-2 flex-1 text-[13px] leading-relaxed">{l.summary}</p>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="muted">{a ? `أفضل نتيجة: ${a.best}/${a.total}` : "لم تجرّب الاختبار"}</span>
                <span className="muted">←</span>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-kufi text-lg font-bold">المستويات</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3 text-[13px]">
          <div><span className="chip">مستوى ١</span><p className="muted mt-2">أساسيات: ما الحجة؟ وما الفرق بين الحقيقة والرأي؟</p></div>
          <div><span className="chip">مستوى ٢</span><p className="muted mt-2">المغالطات الشائعة والتحيزات المعرفية والتحقق من الادعاءات.</p></div>
          <div><span className="chip">مستوى ٣</span><p className="muted mt-2">حدود المجالات: العلم والدين والفلسفة.</p></div>
        </div>
      </div>
    </div>
  );
}
