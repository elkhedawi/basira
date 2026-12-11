import { resetPasswordAction } from "@/app/actions/auth";
import { AuthShell, FormError } from "@/components/auth-shell";

export const metadata = { title: "تعيين كلمة مرور جديدة" };

export default async function ResetPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { token } = await params;
  const sp = await searchParams;
  return (
    <AuthShell title="كلمة مرور جديدة" subtitle="اختر كلمة مرور قوية (٨ أحرف على الأقل)." notice={<FormError error={sp.error} />}>
      <form action={resetPasswordAction} className="card space-y-4 p-6">
        <input type="hidden" name="token" value={token} />
        <div>
          <label className="label" htmlFor="password">كلمة المرور الجديدة</label>
          <input id="password" name="password" type="password" required minLength={8} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="confirm">تأكيد كلمة المرور</label>
          <input id="confirm" name="confirm" type="password" required minLength={8} className="field" />
        </div>
        <button type="submit" className="btn btn-primary w-full">تعيين كلمة المرور</button>
        <p className="muted text-xs">سيتم إنهاء كل الجلسات السابقة لهذا الحساب بعد التغيير.</p>
      </form>
    </AuthShell>
  );
}
