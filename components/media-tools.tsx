"use client";

import { useState } from "react";

type Claim = { claim: string; source: string; evidence: string; confirmed: string; unconfirmed: string; confidence: string };

export function ClaimAnalyzer() {
  const [c, setC] = useState<Claim>({ claim: "", source: "", evidence: "", confirmed: "", unconfirmed: "", confidence: "غير مؤكد" });
  const [report, setReport] = useState<string | null>(null);

  function build() {
    const text = [
      "تقرير تحليل ادعاء — بَصيرة",
      "١) الادعاء الأصلي: " + (c.claim || "—"),
      "٢) المصدر: " + (c.source || "—"),
      "٣) الأدلة المتاحة: " + (c.evidence || "—"),
      "٤) المعلومات المؤكدة: " + (c.confirmed || "—"),
      "٥) المعلومات غير المؤكدة: " + (c.unconfirmed || "—"),
      "٦) النتيجة ودرجة الثقة: " + c.confidence,
      "",
      "ملاحظة: هذا تقرير منظم من إدخالك أنت، وليس تحققًا آليًا من صحة الادعاء.",
    ].join("\n");
    setReport(text);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="card space-y-3 p-5">
        <h2 className="font-kufi font-bold">تحليل ادعاء أو خبر</h2>
        <input value={c.claim} onChange={(e) => setC({ ...c, claim: e.target.value })} className="field" placeholder="الادعاء الأصلي كما قيل" />
        <input value={c.source} onChange={(e) => setC({ ...c, source: e.target.value })} className="field" placeholder="من قاله أولًا؟ رابط أو اسم" />
        <textarea value={c.evidence} onChange={(e) => setC({ ...c, evidence: e.target.value })} rows={2} className="field" placeholder="الأدلة المتاحة" />
        <textarea value={c.confirmed} onChange={(e) => setC({ ...c, confirmed: e.target.value })} rows={2} className="field" placeholder="ما تم تأكيده من مصادر مستقلة" />
        <textarea value={c.unconfirmed} onChange={(e) => setC({ ...c, unconfirmed: e.target.value })} rows={2} className="field" placeholder="ما لم يتأكد أو يفتقد مصدرًا" />
        <select value={c.confidence} onChange={(e) => setC({ ...c, confidence: e.target.value })} className="field">
          <option>مؤكد</option>
          <option>مرجح</option>
          <option>غير مؤكد</option>
          <option>مرفوض</option>
        </select>
        <button type="button" onClick={build} className="btn btn-primary w-full">أنشئ التقرير</button>
      </div>

      <div className="card p-5">
        <h2 className="font-kufi font-bold">التقرير</h2>
        {report ? (
          <>
            <pre className="mt-3 whitespace-pre-wrap rounded-xl p-4 text-[13px] leading-relaxed" style={{ background: "var(--surface-2)" }}>{report}</pre>
            <button type="button" className="btn btn-ghost btn-sm mt-3" onClick={() => navigator.clipboard.writeText(report).catch(() => {})}>نسخ التقرير</button>
          </>
        ) : (
          <p className="muted mt-3 text-sm">املأ الحقول ليظهر تقرير منظم بالعناصر الستة المطلوبة.</p>
        )}
        <p className="muted mt-4 text-[12px] leading-relaxed">
          لا ندّعي كشف التزييف أو التحقق القطعي من الصور دون أدلة كافية. التقرير يوثّق ما لديك، ودرجة الثقة تقديرية.
        </p>
      </div>
    </div>
  );
}

const QUESTIONS = [
  "أفتح الهاتف قبل أن أترك السرير.",
  "أتحقق من الإشعارات كل عشر دقائق تقريبًا.",
  "أؤجل مهمة مهمة بسبب التمرير.",
  "أشعر بالقلق عندما يكون الهاتف بعيدًا عني.",
  "أقارن حياتي بما أراه على السوشيال ميديا.",
  "أنام والهاتف بجانبي في السرير.",
];

export function ScreenHabitsQuiz() {
  const [answers, setAnswers] = useState<number[]>(Array(QUESTIONS.length).fill(0));
  const [done, setDone] = useState(false);
  const total = answers.reduce((a, b) => a + b, 0);
  const band = total <= 6 ? "منخفض" : total <= 12 ? "متوسط" : "مرتفع";

  return (
    <div className="card p-5">
      <h2 className="font-kufi font-bold">قياس سريع لعلاقتك بالشاشة</h2>
      <p className="muted mt-1 text-xs">ستة أسئلة، إجابة من ٠ (أبدًا) إلى ٣ (دائمًا).</p>
      <div className="mt-3 space-y-2">
        {QUESTIONS.map((q, i) => (
          <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2" style={{ background: "var(--surface-2)" }}>
            <span className="text-[13px]">{q}</span>
            <input
              type="range" min={0} max={3} value={answers[i]}
              onChange={(e) => { const a = [...answers]; a[i] = Number(e.target.value); setAnswers(a); }}
              className="w-28" aria-label={q}
            />
            <span className="muted w-6 text-center text-xs">{answers[i]}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => setDone(true)} className="btn btn-ghost btn-sm mt-3">احسب</button>
      {done ? (
        <p className="mt-3 text-sm">
          مجموعك: <strong>{total}</strong> من ١٨ — مستوى الانشغال الرقمي: <strong>{band}</strong>.
          {band === "مرتفع" ? " جرّب تحدي ٧ أيام للاستخدام الواعي." : " استمر في المراقبة الأسبوعية."}
        </p>
      ) : null}
    </div>
  );
}
