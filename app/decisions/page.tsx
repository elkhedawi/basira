import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { DecisionBuilder } from "@/components/decision-builder";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "ميزان القرارات" };

export default async function DecisionsPage() {
  const user = await currentUser();
  const mine = user
    ? await all<{ id: string; title: string; created_at: string }>(
        "SELECT id,title,created_at FROM decisions WHERE user_id = ? ORDER BY created_at DESC LIMIT 6", user.id
      )
    : [];

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="ميزان القرارات"
        title="قارن، لا تُجبَر"
        desc="حدد خياراتك ومعاييرك وأوزانها، ثم قيّم كل خيار. النتيجة مقارنة واضحة، والقرار لك وحدك."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div>
          {!user ? (
            <div className="mb-4 rounded-xl px-4 py-3 text-sm" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
              يمكنك التجربة الآن، لكن الحفظ يحتاج <Link href="/login?next=/decisions" className="underline">حسابًا</Link>.
            </div>
          ) : null}
          <div className="mb-4 rounded-xl px-4 py-3 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>الحفظ مغلق في نسخة العرض؛ الأداة للمعاينة، وتقرير نموذجي معروض في «قراراتي السابقة».</div>
          <fieldset disabled={DEMO_READ_ONLY}><DecisionBuilder /></fieldset>
        </div>
        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-kufi font-bold">كيف يعمل؟</h2>
            <ol className="muted mt-3 space-y-2 text-[13px]">
              <li>١. اكتب القرار والقيود.</li>
              <li>٢. أضف الخيارات الواقعية.</li>
              <li>٣. اختر المعايير وأعطِ كل معيار وزنًا.</li>
              <li>٤. قيّم كل خيار في كل معيار.</li>
              <li>٥. راجع النتيجة، ثم اكتب ملاحظاتك.</li>
            </ol>
          </div>
          {user ? (
            <div className="card p-5">
              <h2 className="font-kufi font-bold">قراراتي السابقة</h2>
              <div className="mt-3 space-y-2">
                {mine.length === 0 ? <Empty>لا قرارات محفوظة.</Empty> : null}
                {mine.map((d) => (
                  <Link key={d.id} href={`/decisions/${d.id}`} className="block rounded-lg px-3 py-2 text-[13px]" style={{ background: "var(--surface-2)" }}>
                    {d.title}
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
