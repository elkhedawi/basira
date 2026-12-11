import Link from "next/link";
import { Wordmark } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t" style={{ borderColor: "var(--border)", background: "var(--bg-alt)" }}>
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Wordmark />
          <p className="muted mt-4 text-sm leading-relaxed">
            منظومة للوعي والتفكير والحياة العملية. افهم نفسك، افهم العالم، واعرف طريقك.
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">الأقسام</h3>
          <ul className="space-y-2 text-sm muted">
            <li><Link href="/islam">الدين والحياة</Link></li>
            <li><Link href="/critical-thinking">التفكير النقدي</Link></li>
            <li><Link href="/media-lab">مختبر الميديا</Link></li>
            <li><Link href="/self-awareness">فهم النفس</Link></li>
            <li><Link href="/lab">المختبر الواقعي</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">الأدوات</h3>
          <ul className="space-y-2 text-sm muted">
            <li><Link href="/assistant">المساعد الذكي</Link></li>
            <li><Link href="/analyzer">محلل المواقف</Link></li>
            <li><Link href="/decisions">ميزان القرارات</Link></li>
            <li><Link href="/community">المجتمع المجهول</Link></li>
            <li><Link href="/search">البحث الشامل</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold">المنصة</h3>
          <ul className="space-y-2 text-sm muted">
            <li><Link href="/sources">المصادر والمصداقية</Link></li>
            <li><Link href="/privacy">سياسة الخصوصية</Link></li>
            <li><Link href="/about">عن بصيرة</Link></li>
            <li><Link href="/admin">لوحة الإدارة</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t py-6" style={{ borderColor: "var(--border)" }}>
        <div className="wrap flex flex-wrap items-center justify-between gap-3 text-xs muted">
          <span>© {new Date().getFullYear()} بَصيرة | BASIRA — جميع الحقوق محفوظة.</span>
          <span>المحتوى توعوي وتعليمي، وليس تشخيصًا طبيًا أو فتوى شخصية.</span>
        </div>
      </div>
    </footer>
  );
}
