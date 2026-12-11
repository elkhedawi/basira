import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { AnalyzerForm } from "@/components/analyzer-form";
import { SectionHead, Empty } from "@/components/ui";
import { aiConfig } from "@/lib/ai";

export const dynamic = "force-dynamic";
export const metadata = { title: "محلل المواقف" };

export default async function AnalyzerPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser();
  const cfg = await aiConfig();
  const mine = user
    ? await all<{ id: string; situation: string; created_at: string }>(
        "SELECT id, situation, created_at FROM analyses WHERE user_id = ? ORDER BY created_at DESC LIMIT 5", user.id
      )
    : [];

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="محلل المواقف"
        title="موقف واحد، خمسة محاور"
        desc="اكتب الموقف، افصل الحقائق عن الافتراضات، ثم راجع الخيارات بمزاياها وعيوبها ومخاطرها."
      />

      {sp.error ? (
        <div className="mb-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>{sp.error}</div>
      ) : null}

      {!cfg.configured ? (
        <div className="mb-6 rounded-xl p-4 text-[13px] leading-relaxed" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
          <strong>التحليل التلقائي بالذكاء الاصطناعي غير مفعّل في هذه النسخة.</strong> الأداة تعمل الآن كـ«ورقة تحليل موجّهة»:
          تحفظ مدخلاتك وتُخرج تقريرًا منظمًا من إجاباتك. عند ربط مزود AI سيُضاف اقتراح أولي للمحاور، ويظل القرار لك.
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          {!user ? (
            <div className="mb-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
              يمكنك تعبئة التحليل الآن، لكن حفظه يحتاج <Link href="/login?next=/analyzer" className="underline">حسابًا</Link>.
            </div>
          ) : null}
          <div className="mb-4 rounded-xl px-4 py-3 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>التحليل مغلق في نسخة العرض: لا تُحفظ مدخلات شخصية قبل اعتماد ضوابط الإشراف والخصوصية.</div>
          <fieldset disabled={DEMO_READ_ONLY}><AnalyzerForm /></fieldset>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-kufi font-bold">قواعد التحليل</h2>
            <ul className="muted mt-3 space-y-2 text-[13px]">
              <li>◆ لا نعرض الاستنتاج كحقيقة مؤكدة.</li>
              <li>◆ لا نتخذ القرار بدلًا عنك.</li>
              <li>◆ الجانب الشرعي يُنسب لأهله، ولا يُفتى لك شخصيًا.</li>
              <li>◆ الجانب النفسي توعوي، لا تشخيص.</li>
            </ul>
          </div>
          {user ? (
            <div className="card p-5">
              <h2 className="font-kufi font-bold">تحليلاتي</h2>
              <div className="mt-3 space-y-2">
                {mine.length === 0 ? <Empty>لا تحليلات محفوظة.</Empty> : null}
                {mine.map((a) => (
                  <Link key={a.id} href={`/analyzer/${a.id}`} className="block rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--surface-2)" }}>
                    {a.situation.slice(0, 60)}…
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
