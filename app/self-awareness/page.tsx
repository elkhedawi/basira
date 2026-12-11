import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { logMood } from "@/app/actions/user";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "فهم النفس والسلوك" };

const MOODS = ["هادئ", "مرتاح", "متوسط", "قلق", "متضايق", "غاضب", "متعب"];

export default async function SelfAwarenessPage() {
  const user = await currentUser();
  const logs = user
    ? await all<{ id: string; day: string; mood: string; note: string | null }>(
        "SELECT id,day,mood,note FROM mood_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT 10", user.id
      )
    : [];
  const habitCount = user
    ? (await all<{ c: number }>("SELECT COUNT(*) c FROM habit_logs WHERE user_id = ?", user.id))[0].c
    : 0;

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="فهم النفس والسلوك"
        title="راقب نفسك بلا قسوة"
        desc="سجل يومي للمشاعر، تحليل للعادات، وأدوات للتسويف والانضباط والمقارنة الاجتماعية."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <div className="card p-6">
            <h2 className="font-kufi text-lg font-bold">كيف تشعر الآن؟</h2>
            {user ? (
              <form action={logMood} className="mt-4 space-y-3">
                <div className="flex flex-wrap gap-2">
                  {MOODS.map((m) => (
                    <label key={m} className="chip cursor-pointer">
                      <input type="radio" name="mood" value={m} required className="me-1" />
                      {m}
                    </label>
                  ))}
                </div>
                <textarea name="note" rows={2} className="field" placeholder="ما الذي أثّر في شعورك اليوم؟ (اختياري)" />
                <button type="submit" className="btn btn-primary btn-sm" disabled={DEMO_READ_ONLY}>سجّل في يومياتي</button>
              </form>
            ) : (
              <p className="muted mt-2 text-sm"><Link href="/login?next=/self-awareness" className="underline">سجّل الدخول</Link> لتسجيل مشاعرك ومتابعتها.</p>
            )}
          </div>

          <div className="card p-6">
            <h2 className="font-kufi text-lg font-bold">سجل المشاعر</h2>
            <div className="mt-3 space-y-2">
              {logs.length === 0 ? <Empty>لا سجلات بعد.</Empty> : null}
              {logs.map((l) => (
                <div key={l.id} className="rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold">{l.mood}</span>
                    <span className="muted text-xs">{l.day}</span>
                  </div>
                  {l.note ? <p className="muted mt-1 text-[12px]">{l.note}</p> : null}
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-kufi text-lg font-bold">ثلاث أدوات تعمل الآن</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3 text-[13px]">
              <div className="rounded-xl p-3" style={{ background: "var(--surface-2)" }}>
                <div className="font-semibold">تفكيك التسويف</div>
                <p className="muted mt-1">اكتب الشعور المرتبط بالمهمة، ثم نفّذ أول دقيقتين فقط.</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: "var(--surface-2)" }}>
                <div className="font-semibold">مقارنة عادلة</div>
                <p className="muted mt-1">استبدل المقارنة بالآخرين بمقارنة مع نفسك قبل شهر.</p>
              </div>
              <div className="rounded-xl p-3" style={{ background: "var(--surface-2)" }}>
                <div className="font-semibold">حد الانضباط</div>
                <p className="muted mt-1">عادة واحدة صغيرة، مربوطة بعادة موجودة، لثلاثة أسابيع.</p>
              </div>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-kufi font-bold">ملخصك</h2>
            <div className="muted mt-2 space-y-1 text-[13px]">
              <div>سجلات المشاعر: {logs.length}</div>
              <div>تسجيلات العادات: {habitCount}</div>
            </div>
            <Link href="/dashboard" className="btn btn-ghost btn-sm mt-3 w-full">لوحة التقدم</Link>
          </div>
          <div className="card p-5">
            <h2 className="font-kufi font-bold">حدود الأداة</h2>
            <p className="muted mt-2 text-[12px] leading-relaxed">
              المحتوى توعوي وتعليمي، وليس تشخيصًا نفسيًا أو طبيًا. إن استمر ضيق شديد أو فكرت في إيذاء نفسك،
              تحدث فورًا مع مختص أو جهة طوارئ في بلدك.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
