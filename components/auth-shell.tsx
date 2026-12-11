import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  notice,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <div className="wrap grid min-h-[calc(100vh-4rem)] items-center gap-10 py-12 lg:grid-cols-2">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center gap-3">
          <Logo size={40} />
          <div>
            <div className="font-kufi text-lg font-bold">بَصيرة</div>
            <div className="muted text-xs">افهم نفسك، افهم العالم، واعرف طريقك</div>
          </div>
        </div>
        <h1 className="font-kufi text-2xl font-bold">{title}</h1>
        <p className="muted mt-1 mb-6 text-sm">{subtitle}</p>
        {notice}
        {children}
        {footer ? <div className="muted mt-6 text-sm">{footer}</div> : null}
      </div>

      <aside className="hidden lg:block">
        <div className="card p-8">
          <div className="eyebrow">لماذا حساب؟</div>
          <ul className="mt-4 space-y-4 text-sm">
            {[
              ["لوحة تقدم", "أهدافك وعاداتك وتحدياتك في مكان واحد."],
              ["حفظ المحتوى", "بطاقات الوعي والدروس التي تريد العودة إليها."],
              ["سجل المحادثات", "محادثات المساعد محفوظة وقابلة للبحث."],
              ["مجتمع بلا اسم", "تسأل بحرية، ولقبك يتغيّر مع كل موضوع."],
            ].map(([t, d]) => (
              <li key={t} className="flex gap-3">
                <span style={{ color: "var(--gold)" }}>◆</span>
                <div>
                  <div className="font-semibold">{t}</div>
                  <div className="muted text-[13px]">{d}</div>
                </div>
              </li>
            ))}
          </ul>
          <p className="muted mt-6 border-t pt-4 text-xs" style={{ borderColor: "var(--border)" }}>
            لا إعلانات، ولا بيع بيانات. تفاصيل سياسة الخصوصية في{" "}
            <Link href="/privacy" className="underline">هذه الصفحة</Link>.
          </p>
        </div>
      </aside>
    </div>
  );
}

export function FormError({ error, saved }: { error?: string; saved?: boolean }) {
  if (!error && !saved) return null;
  return (
    <div
      className="mb-4 rounded-xl px-4 py-3 text-[13px]"
      style={{
        background: error ? "var(--gold-soft)" : "var(--accent-soft)",
        border: `1px solid ${error ? "var(--gold)" : "var(--accent)"}`,
      }}
      role={error ? "alert" : "status"}
    >
      {error || "تم الحفظ."}
    </div>
  );
}
