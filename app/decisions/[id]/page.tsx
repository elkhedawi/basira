import Link from "next/link";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function DecisionReport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/decisions/${id}`);
  const row = await one<{ id: string; title: string; payload: string; created_at: string }>(
    "SELECT id,title,payload,created_at FROM decisions WHERE id = ? AND user_id = ?", id, user.id
  );
  if (!row) notFound();
  const p = JSON.parse(row!.payload || "{}") as {
    options?: string[];
    criteria?: { name: string; weight: number }[];
    scores?: number[][];
    notes?: string;
    constraints?: string;
  };
  const options = p.options ?? [];
  const criteria = p.criteria ?? [];
  const scores = p.scores ?? [];
  const wsum = criteria.reduce((a, c) => a + c.weight, 0) || 1;
  const totals = options.map((_, oi) => criteria.reduce((acc, c, ci) => acc + c.weight * (scores[oi]?.[ci] ?? 0), 0) / wsum);
  const ranked = options.map((o, i) => ({ name: o, score: totals[i] })).sort((a, b) => b.score - a.score);

  return (
    <div className="wrap py-10">
      <Link href="/decisions" className="muted text-xs underline">← ميزان القرارات</Link>
      <h1 className="mt-1 font-kufi text-2xl font-bold">{row!.title}</h1>
      <p className="muted text-xs">{new Date(row!.created_at).toLocaleString("ar-EG")}</p>

      <section className="card mt-6 overflow-hidden">
        <div className="p-6 pb-0"><h2 className="font-kufi font-bold">مصفوفة القرار</h2></div>
        <div className="mt-4 overflow-x-auto">
          <table className="table-basic">
            <thead>
              <tr>
                <th>الخيار</th>
                {criteria.map((c, i) => <th key={i}>{c.name} <span className="muted">(×{c.weight})</span></th>)}
                <th>النتيجة</th>
              </tr>
            </thead>
            <tbody>
              {options.map((o, oi) => (
                <tr key={oi}>
                  <td className="font-semibold">{o}</td>
                  {criteria.map((_, ci) => <td key={ci}>{scores[oi]?.[ci] ?? "—"}</td>)}
                  <td className="font-kufi font-bold">{(totals[oi] ?? 0).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card mt-4 p-6">
        <h2 className="font-kufi font-bold">الترتيب وفق أوزانك</h2>
        <ol className="mt-3 space-y-2">
          {ranked.map((r, i) => (
            <li key={r.name} className="flex items-center justify-between rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
              <span className="text-sm"><span className="muted me-2">{i + 1}.</span>{r.name}</span>
              <span className="font-kufi text-sm font-bold">{r.score.toFixed(2)} / 5</span>
            </li>
          ))}
        </ol>
        <p className="muted mt-4 text-[13px] leading-relaxed">
          الأعلى ترجيحًا وفق أرقامك هو «{ranked[0]?.name ?? "—"}». هذا ليس قرارًا، بل صورة لما تفضّله أوزانك أنت؛
          راجع الملاحظات والقيود قبل أن تقرر.
        </p>
      </section>

      {p.constraints || p.notes ? (
        <section className="card mt-4 p-6">
          {p.constraints ? <p className="text-sm"><span className="font-semibold">القيود: </span><span className="muted">{p.constraints}</span></p> : null}
          {p.notes ? <p className="mt-3 whitespace-pre-wrap text-sm"><span className="font-semibold">ملاحظاتك: </span><span className="muted">{p.notes}</span></p> : null}
        </section>
      ) : null}
    </div>
  );
}
