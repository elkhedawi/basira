import { DEMO_READ_ONLY } from "@/lib/demo";

export function DemoBanner() {
  if (!DEMO_READ_ONLY) return null;
  return (
    <div className="border-b text-center text-[12px]" style={{ borderColor: "var(--border)", background: "var(--gold-soft)", color: "var(--text)" }}>
      <div className="wrap flex flex-wrap items-center justify-center gap-2 py-1.5">
        <span className="font-semibold">نسخة عرض للقراءة فقط</span>
        <span className="muted">· البيانات الظاهرة تجريبية</span>
        <span className="muted">· التسجيل والنشر والتحليل والحفظ وإرسال الرسائل لمزود AI مغلقة</span>
      </div>
    </div>
  );
}
