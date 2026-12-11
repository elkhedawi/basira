import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { logScreenTime } from "@/app/actions/user";
import { ClaimAnalyzer, ScreenHabitsQuiz } from "@/components/media-tools";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "مختبر الميديا" };

export default async function MediaLabPage() {
  const user = await currentUser();
  const logs = user
    ? await all<{ id: string; day: string; minutes: number; note: string | null }>(
        "SELECT id,day,minutes,note FROM screen_time_logs WHERE user_id = ? ORDER BY day DESC LIMIT 7", user.id
      )
    : [];

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="مختبر الميديا"
        title="افحص قبل أن تصدّق أو تنشر"
        desc="أدوات عملية: تحليل ادعاء بعناصره الستة، قياس عاداتك الرقمية، وتسجيل وقت الشاشة يوميًا."
      />

      <ClaimAnalyzer />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <ScreenHabitsQuiz />

        <div className="card p-5">
          <h2 className="font-kufi font-bold">سجل وقت الشاشة</h2>
          {user ? (
            <form action={logScreenTime} className="mt-3 flex flex-wrap gap-2">
              <input name="minutes" type="number" min={1} max={1439} required className="field w-28" placeholder="دقائق" />
              <input name="note" className="field flex-1" placeholder="ملاحظة (اختياري)" />
              <button type="submit" className="btn btn-primary btn-sm" disabled={DEMO_READ_ONLY}>سجّل اليوم</button>
            </form>
          ) : (
            <p className="muted mt-2 text-sm"><Link href="/login?next=/media-lab" className="underline">سجّل الدخول</Link> لتسجيل وقتك اليومي.</p>
          )}
          <div className="mt-3 space-y-1">
            {logs.length === 0 ? <Empty>لا سجلات بعد.</Empty> : null}
            {logs.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-lg px-3 py-1.5 text-[13px]" style={{ background: "var(--surface-2)" }}>
                <span>{l.day}</span>
                <span className="muted">{Math.floor(l.minutes / 60)} س {l.minutes % 60} د {l.note ? `· ${l.note}` : ""}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-kufi text-lg font-bold">فهم الخوارزميات بلا مبالغة</h2>
        <ul className="muted mt-3 space-y-2 text-[13px] leading-relaxed">
          <li>◆ الترتيب في المنصات يعتمد على إشارات تفاعل (وقت المشاهدة، النقر، التفاعل) وليس على «الحقيقة».</li>
          <li>◆ المحتوى المستفز يحصل على تفاعل أعلى، لا لأنه أدق.</li>
          <li>◆ التوصيات تعزز ما تشاهده، فتقلّ فرصك في رؤية الرأي الآخر إن لم تبحث عنه.</li>
          <li>◆ قاعدتك العملية: مصدر أول، تاريخ، ومصدر مستقل ثانٍ قبل المشاركة.</li>
        </ul>
        <Link href="/critical-thinking/verify-a-claim" className="btn btn-ghost btn-sm mt-4">درس: كيف تتحقق من ادعاء؟</Link>
      </div>
    </div>
  );
}
