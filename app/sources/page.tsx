import { all } from "@/lib/db";
import { SectionHead } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "المصادر والمصداقية" };

export default async function SourcesPage() {
  const sources = await all<{ id: string; name: string; kind: string; trust_level: string; url: string | null; note: string }>(
    "SELECT * FROM sources ORDER BY trust_level, name"
  );

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="المصداقية"
        title="سجل المصادر"
        desc="كل مادة في المنصة لها مرجع. هذا السجل يوضح نوع كل مصدر وكيف نتعامل معه."
      />

      <div className="grid gap-4 md:grid-cols-3">
        {[
          ["النص الشرعي", "يُنقل بالحرف، مع السورة والآية أو رقم الحديث وتخريجه."],
          ["البحث العلمي", "يُذكر الباحث والسنة والمجلة، وتُبيّن درجة اليقين وحدود الدليل."],
          ["الاجتهاد البشري", "يُنسب لصاحبه، ويُفصل عن النص، ولا يُقدَّم كحكم نهائي لحالتك."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5">
            <h2 className="font-kufi font-bold">{t}</h2>
            <p className="muted mt-2 text-[13px] leading-relaxed">{d}</p>
          </div>
        ))}
      </div>

      <div className="card mt-6 overflow-x-auto">
        <table className="table-basic">
          <thead>
            <tr><th>المصدر</th><th>النوع</th><th>درجة الثقة</th><th>ملاحظة الاستخدام</th><th>الرابط</th></tr>
          </thead>
          <tbody>
            {sources.map((s) => (
              <tr key={s.id}>
                <td className="font-semibold">{s.name}</td>
                <td className="muted">{s.kind}</td>
                <td><span className="chip">{s.trust_level}</span></td>
                <td className="muted text-[13px]">{s.note}</td>
                <td className="text-xs">
                  {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline">فتح ↗</a> : <span className="muted">مطبوع</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card mt-6 p-6">
        <h2 className="font-kufi text-lg font-bold">ما لا نفعله</h2>
        <ul className="muted mt-3 space-y-2 text-[13px]">
          <li>◆ لا نختلق مرجعًا أو رقم حديث.</li>
          <li>◆ لا نقدّم استنتاجًا على أنه حقيقة مؤكدة.</li>
          <li>◆ لا نفتي في حالة شخصية، ولا نشخّص مرضيًا.</li>
          <li>◆ لا نعرض بيانات أو أرقامًا بلا مصدرها.</li>
        </ul>
      </div>
    </div>
  );
}
