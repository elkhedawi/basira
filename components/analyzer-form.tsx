"use client";

import { useState } from "react";
import { saveAnalysis } from "@/app/actions/tools";

type Opt = { name: string; pros: string; cons: string; risk: string };

const AXES = [
  { key: "sharia", label: "الجانب الشرعي", hint: "ما يتعلق بالحكم الشرعي أو القيمي، مع نسبته لصاحبه — دون فتوى شخصية." },
  { key: "logic", label: "الجانب العقلي والمنطقي", hint: "ما الأدلة؟ وما الافتراضات غير المثبتة؟" },
  { key: "psych", label: "الجانب النفسي", hint: "ما المشاعر والدوافع؟ وما أثر القرار عليك؟" },
  { key: "social", label: "الجانب الاجتماعي", hint: "من يتأثر؟ وما توقعات العرف والعلاقات؟" },
  { key: "practical", label: "الجانب العملي", hint: "ما المتاح فعليًا: وقت، مال، قدرات، بدائل." },
];

export function AnalyzerForm() {
  const [opts, setOpts] = useState<Opt[]>([
    { name: "الخيار الأول", pros: "", cons: "", risk: "" },
    { name: "الخيار الثاني", pros: "", cons: "", risk: "" },
  ]);
  const [payload, setPayload] = useState("{}");

  function update(i: number, field: keyof Opt, value: string) {
    setOpts((prev) => prev.map((o, idx) => (idx === i ? { ...o, [field]: value } : o)));
  }

  function collect(form: HTMLFormElement) {
    const fd = new FormData(form);
    const data = {
      facts: String(fd.get("facts") || ""),
      assumptions: String(fd.get("assumptions") || ""),
      axes: Object.fromEntries(AXES.map((a) => [a.key, String(fd.get(a.key) || "")])),
      options: opts.filter((o) => o.name.trim()),
      plan: String(fd.get("plan") || ""),
      constraints: String(fd.get("constraints") || ""),
    };
    const json = JSON.stringify(data);
    setPayload(json);
    const hidden = form.querySelector('input[name="payload"]') as HTMLInputElement | null;
    if (hidden) hidden.value = json;
  }

  return (
    <form action={saveAnalysis} onSubmit={(e) => collect(e.currentTarget)} className="space-y-6">
      <input type="hidden" name="payload" value={payload} />

      <section className="card p-6">
        <label className="label" htmlFor="situation">اكتب الموقف كما هو</label>
        <textarea id="situation" name="situation" rows={5} required minLength={10} className="field" placeholder="مثال: تخرجت وعرض عليّ عمل بعيد عن تخصصي، وأهلي يرفضون الانتقال…" />
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="facts">الحقائق المعروفة</label>
            <textarea id="facts" name="facts" rows={3} className="field" placeholder="ما تعرفه بيقين، بأرقام وتواريخ." />
          </div>
          <div>
            <label className="label" htmlFor="assumptions">الافتراضات (ليست حقائق)</label>
            <textarea id="assumptions" name="assumptions" rows={3} className="field" placeholder="ما تفترضه دون دليل كافٍ." />
          </div>
        </div>
        <div className="mt-4">
          <label className="label" htmlFor="constraints">القيود</label>
          <input id="constraints" name="constraints" className="field" placeholder="وقت، مال، مكان، التزامات أسرية…" />
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-kufi text-lg font-bold">خمسة محاور</h2>
        <div className="mt-4 grid gap-4">
          {AXES.map((a) => (
            <div key={a.key}>
              <label className="label" htmlFor={a.key}>{a.label}</label>
              <textarea id={a.key} name={a.key} rows={2} className="field" placeholder={a.hint} />
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-kufi text-lg font-bold">الخيارات المتاحة</h2>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setOpts((p) => [...p, { name: "", pros: "", cons: "", risk: "" }])}>
            + خيار
          </button>
        </div>
        <div className="mt-4 space-y-4">
          {opts.map((o, i) => (
            <div key={i} className="rounded-xl p-4" style={{ background: "var(--surface-2)" }}>
              <input value={o.name} onChange={(e) => update(i, "name", e.target.value)} className="field" placeholder={`اسم الخيار ${i + 1}`} />
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <textarea value={o.pros} onChange={(e) => update(i, "pros", e.target.value)} rows={2} className="field" placeholder="المزايا" />
                <textarea value={o.cons} onChange={(e) => update(i, "cons", e.target.value)} rows={2} className="field" placeholder="العيوب" />
                <textarea value={o.risk} onChange={(e) => update(i, "risk", e.target.value)} rows={2} className="field" placeholder="المخاطر" />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <label className="label" htmlFor="plan">خطة تصرف مقترحة (خطوات قابلة للتنفيذ)</label>
        <textarea id="plan" name="plan" rows={4} className="field" placeholder="١. …&#10;٢. …&#10;٣. …" />
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary">احفظ التحليل واعرض التقرير</button>
        <span className="muted text-xs">التحليل يُبنى على مدخلاتك، ولا يحل محل استشارة مختص أو فتوى شخصية.</span>
      </div>
    </form>
  );
}
