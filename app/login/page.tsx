import Link from "next/link";
import { loginAction } from "@/app/actions/auth";
import { AuthShell, FormError } from "@/components/auth-shell";

export const metadata = { title: "تسجيل الدخول" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; next?: string; reset?: string; revoked?: string }>;
}) {
  const sp = await searchParams;
  const next = sp.next || "/dashboard";

  return (
    <AuthShell
      title="تسجيل الدخول"
      subtitle="أكمل من حيث توقفت: أهدافك، تحدياتك، ومحادثاتك محفوظة."
      notice={
        <FormError
          error={sp.error}
          saved={sp.reset ? true : sp.revoked ? true : undefined}
        />
      }
      footer={
        <>
          ليس لديك حساب؟ <Link href="/signup" className="font-semibold underline">أنشئ حسابًا</Link>
          {" · "}
          <Link href="/forgot-password" className="underline">نسيت كلمة المرور؟</Link>
        </>
      }
    >
      {sp.reset ? <div className="muted mb-3 text-xs">تم تعيين كلمة المرور. سجّل الدخول من جديد.</div> : null}
      <form action={loginAction} className="card space-y-4 p-6">
        <div>
          <label className="label" htmlFor="email">البريد الإلكتروني</label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" placeholder="name@example.com" dir="ltr" />
        </div>
        <div>
          <label className="label" htmlFor="password">كلمة المرور</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="field" placeholder="••••••••" />
        </div>
        <input type="hidden" name="next" value={next} />
        <button type="submit" className="btn btn-primary w-full">دخول</button>
        <p className="muted text-center text-xs">الجلسة محمية بكوكي httpOnly، وكلمة المرور مجزأة بـscrypt.</p>
      </form>
    </AuthShell>
  );
}
