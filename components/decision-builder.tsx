"use client";

import { useMemo, useState } from "react";
import { saveDecision } from "@/app/actions/tools";

type Criterion = { name: string; weight: number };

export function DecisionBuilder() {
  const [options, setOptions] = useState<string[]>(["الخيار الأول", "الخيار الثاني"]);
  const [criteria, setCriteria] = useState<Criterion[]>([
    { name: "الجدوى العملية", weight: 4 },
    { name: "الأثر بعيد المدى", weight: 5 },
    { name: "الراحة النفسية", weight: 3 },
  ]);
  const [scores, setScores] = useState<number[][]>(() => [[3, 3, 3], [3, 3, 3]]);
  const [payload, setPayload] = useState("{}");

  const totals = useMemo(() => {
    const wsum = criteria.reduce((a, c) => a + c.weight, 0) || 1;
    return options.map((_, oi) =>
      criteria.reduce((acc, c, ci) => acc + c.weight * (scores[oi]?.[ci] ?? 0), 0) / wsum
    );
  }, [options, criteria, scores]);

  const best = totals.indexOf(Math.max(...totals));

  function setScore(oi: number, ci: number, v: number) {
    setScores((prev) => {
      const next = prev.map((row) => [...row]);
      while (next.length < options.length) next.push([]);
      next[oi][ci] = v;
      return next;
    });
  }

  function addOption() {
    setOptions((p) => [...p, `خيار ${p.length + 1}`]);
    setScores((p) => [...p, criteria.map(() => 3)]);
  }

  function addCriterion() {
    setCriteria((p) => [...p, { name: "", weight: 3 }]);
    setScores((p) => p.map((row) => [...row, 3]));
  }

  function collect(form: HTMLFormElement) {
    const fd = new FormData(form);
    const json = JSON.stringify({
      options, criteria, scores,
      notes: String(fd.get("notes") || ""),
      constraints: String(fd.get("constraints") || ""),
    });
    setPayload(json);
    const hidden = form.querySelector('input[name="payload"]') as HTMLInputElement | null;
    if (hidden) hidden.value = json;
  }

  return (
    <form action={saveDecision} onSubmit={(e) => collect(e.currentTarget)} className="space-y-6">
      <input type="hidden" name="payload" value={payload} />

      <section className="card p-6">
        <label className="label" htmlFor="title">القرار الذي تفكر فيه</label>
        <input id="title" name="title" required minLength={2} className="field" placeholder="مثال: أبدأ عملًا حرًا أم أكمل الوظيفة الحالية؟" />
        <div className="mt-4">
          <label className="label" htmlFor="constraints">القيود</label>
          <input id="constraints" name="constraints" className="field" placeholder="دخل شهري، وقت، التزامات أسرية…" />
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-kufi text-lg font-bold">الخيارات</h2>
          <button type="button" onClick={addOption} className="btn btn-ghost btn-sm">+ خيار</button>
        </div>
        <div className="mt-3 space-y-2">
          {options.map((o, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={o}
                onChange={(e) => setOptions((p) => p.map((x, idx) => (idx === i ? e.target.value : x)))}
                className="field"
                placeholder={`اسم الخيار ${i + 1}`}
              />
              {options.length > 2 ? (
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => {
                  setOptions((p) => p.filter((_, idx) => idx !== i));
                  setScores((p) => p.filter((_, idx) => idx !== i));
                }}>حذف</button>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-kufi text-lg font-bold">المعايير وأوزانها</h2>
          <button type="button" onClick={addCriterion} className="btn btn-ghost btn-sm">+ معيار</button>
        </div>
        <div className="mt-3 space-y-2">
          {criteria.map((c, ci) => (
            <div key={ci} className="flex flex-wrap items-center gap-2">
              <input
                value={c.name}
                onChange={(e) => setCriteria((p) => p.map((x, idx) => (idx === ci ? { ...x, name: e.target.value } : x)))}
                className="field flex-1"
                placeholder="اسم المعيار"
              />
              <label className="muted text-xs">الوزن</label>
              <input
                type="number" min={1} max={5} value={c.weight}
                onChange={(e) => setCriteria((p) => p.map((x, idx) => (idx === ci ? { ...x, weight: Number(e.target.value) } : x)))}
                className="field w-20"
              />
            </div>
          ))}
        </div>
      </section>

      <section className="card overflow-hidden">
        <div className="p-6 pb-0">
          <h2 className="font-kufi text-lg font-bold">تقييم كل خيار (١ إلى ٥)</h2>
          <p className="muted mt-1 text-xs">النتيجة = مجموع (الوزن × التقييم) ÷ مجموع الأوزان.</p>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="table-basic">
            <thead>
              <tr>
                <th>الخيار</th>
                {criteria.map((c, ci) => (
                  <th key={ci}>{c.name || `معيار ${ci + 1}`} <span className="muted">(وزن {c.weight})</span></th>
                ))}
                <th>النتيجة</th>
              </tr>
            </thead>
            <tbody>
              {options.map((o, oi) => (
                <tr key={oi}>
                  <td className="font-semibold">{o}</td>
                  {criteria.map((_, ci) => (
                    <td key={ci}>
                      <input
                        type="number" min={1} max={5}
                        value={scores[oi]?.[ci] ?? 3}
                        onChange={(e) => setScore(oi, ci, Number(e.target.value))}
                        className="field w-16"
                        aria-label={`${o} — ${criteria[ci].name}`}
                      />
                    </td>
                  ))}
                  <td className="font-kufi font-bold" style={{ color: oi === best ? "var(--gold)" : "var(--text)" }}>
                    {(totals[oi] ?? 0).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card p-6">
        <label className="label" htmlFor="notes">ملاحظاتك قبل الحفظ</label>
        <textarea id="notes" name="notes" rows={3} className="field" placeholder="ما الذي يقلقك في الخيار الأعلى؟ ما البديل إن فشل؟" />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">احفظ وأعرض التقرير</button>
        <span className="muted text-xs">التقرير يقارن أرقامك؛ القرار يبقى لك.</span>
      </div>
    </form>
  );
}
