import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { signupAction } from "@/app/actions/auth";
import { AuthShell, FormError } from "@/components/auth-shell";

export const metadata = { title: "إنشاء حساب" };

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string }>;
}) {
  const sp = await searchParams;
  return (
    <AuthShell
      title="إنشاء حساب"
      subtitle="دقيقة واحدة، وتبدأ رحلتك داخل المنصة."
      notice={<FormError error={sp.error} />}
      footer={
        <>
          لديك حساب؟ <Link href="/login" className="font-semibold underline">سجّل الدخول</Link>
        </>
      }
    >
      <div className="mb-4 rounded-xl px-4 py-3 text-[13px] leading-relaxed" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>نسخة العرض للقراءة فقط: التسجيل مغلق هنا، ولا تُنشأ حسابات حقيقية. الحسابات الموجودة تجريبية.</div>
      <form action={signupAction} className="card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="name">الاسم</label>
          <input id="name" name="name" required minLength={2} autoComplete="name" className="field" placeholder="اسمك كما تحب أن يُنادى به" />
        </div>
        <div>
          <label className="label" htmlFor="email">البريد الإلكتروني</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" placeholder="name@example.com" dir="ltr" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="password">كلمة المرور</label>
            <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="field" placeholder="٨ أحرف على الأقل" />
          </div>
          <div>
            <label className="label" htmlFor="confirm">تأكيد كلمة المرور</label>
            <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="field" placeholder="أعد الكتابة" />
          </div>
        </div>
        <input type="hidden" name="next" value={sp.next || "/dashboard"} />
        <button type="submit" className="btn btn-primary w-full" disabled={DEMO_READ_ONLY}>إنشاء الحساب</button>
        <p className="muted text-center text-xs">
          بإنشائك الحساب توافق على <Link href="/privacy" className="underline">سياسة الخصوصية</Link>.
        </p>
      </form>
    </AuthShell>
  );
}
