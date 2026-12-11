import Link from "next/link";
import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const AXIS_LABELS: Record<string, string> = {
  sharia: "الجانب الشرعي",
  logic: "الجانب العقلي والمنطقي",
  psych: "الجانب النفسي",
  social: "الجانب الاجتماعي",
  practical: "الجانب العملي",
};

export default async function AnalysisReport({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser(`/analyzer/${id}`);
  const row = await one<{ id: string; situation: string; payload: string; created_at: string }>(
    "SELECT id,situation,payload,created_at FROM analyses WHERE id = ? AND user_id = ?", id, user.id
  );
  if (!row) notFound();
  const p = JSON.parse(row!.payload || "{}") as {
    facts?: string; assumptions?: string; constraints?: string; plan?: string;
    axes?: Record<string, string>;
    options?: { name: string; pros: string; cons: string; risk: string }[];
  };

  return (
    <div className="wrap py-10">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/analyzer" className="muted text-xs underline">← محلل المواقف</Link>
          <h1 className="mt-1 font-kufi text-2xl font-bold">تقرير تحليل الموقف</h1>
          <p className="muted text-xs">{new Date(row!.created_at).toLocaleString("ar-EG")}</p>
        </div>
        <button className="btn btn-ghost btn-sm" type="button" disabled title="التصدير PDF يحتاج خدمة طباعة على الخادم">
          تصدير PDF (غير مفعّل)
        </button>
      </div>

      <section className="card mt-6 p-6">
        <h2 className="font-kufi font-bold">الموقف</h2>
        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-loose">{row!.situation}</p>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="card p-6">
          <h2 className="font-kufi font-bold">الحقائق المعروفة</h2>
          <p className="muted mt-2 whitespace-pre-wrap text-sm">{p.facts || "— لم تُذكر —"}</p>
        </section>
        <section className="card p-6">
          <h2 className="font-kufi font-bold">الافتراضات</h2>
          <p className="muted mt-2 whitespace-pre-wrap text-sm">{p.assumptions || "— لم تُذكر —"}</p>
        </section>
      </div>

      <section className="card mt-4 p-6">
        <h2 className="font-kufi font-bold">المحاور الخمسة</h2>
        <div className="mt-4 space-y-4">
          {Object.entries(AXIS_LABELS).map(([key, label]) => (
            <div key={key} className="border-s-2 ps-4" style={{ borderColor: "var(--gold)" }}>
              <div className="text-sm font-semibold">{label}</div>
              <p className="muted mt-1 whitespace-pre-wrap text-[13px]">{p.axes?.[key] || "— لم يُذكر —"}</p>
            </div>
          ))}
        </div>
        {p.constraints ? <p className="muted mt-4 text-[13px]">القيود: {p.constraints}</p> : null}
      </section>

      <section className="card mt-4 overflow-hidden">
        <div className="p-6 pb-0"><h2 className="font-kufi font-bold">مقارنة الخيارات</h2></div>
        <table className="table-basic mt-4">
          <thead>
            <tr><th>الخيار</th><th>المزايا</th><th>العيوب</th><th>المخاطر</th></tr>
          </thead>
          <tbody>
            {(p.options ?? []).length === 0 ? (
              <tr><td colSpan={4} className="muted">لم تُضف خيارات.</td></tr>
            ) : (
              (p.options ?? []).map((o) => (
                <tr key={o.name}>
                  <td className="font-semibold">{o.name}</td>
                  <td className="muted whitespace-pre-wrap">{o.pros || "—"}</td>
                  <td className="muted whitespace-pre-wrap">{o.cons || "—"}</td>
                  <td className="muted whitespace-pre-wrap">{o.risk || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      <section className="card mt-4 p-6">
        <h2 className="font-kufi font-bold">خطة التصرف</h2>
        <p className="mt-2 whitespace-pre-wrap text-[15px] leading-loose">{p.plan || "— لم تُكتب خطة —"}</p>
      </section>

      <p className="muted mt-6 text-xs leading-relaxed">
        هذا التقرير مبني على مدخلاتك أنت، ولا يُعد فتوى شرعية ولا تشخيصًا نفسيًا ولا قرارًا نهائيًا.
        راجع مختصًا أو أهل العلم في المسائل التي تحتاج ذلك.
      </p>
    </div>
  );
}
