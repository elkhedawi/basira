import Link from "next/link";
import { requestResetAction } from "@/app/actions/auth";
import { AuthShell } from "@/components/auth-shell";

export const metadata = { title: "استعادة كلمة المرور" };

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
}) {
  const sp = await searchParams;
  return (
    <AuthShell
      title="استعادة كلمة المرور"
      subtitle="أدخل بريدك ليُنشأ رابط استعادة صالح لساعة واحدة."
      footer={
        <>
          تذكرت كلمة المرور؟ <Link href="/login" className="underline">تسجيل الدخول</Link>
        </>
      }
    >
      {sp.sent ? (
        <div className="card p-6">
          <h2 className="font-kufi font-bold">تم إنشاء طلب الاستعادة</h2>
          <p className="muted mt-2 text-sm leading-relaxed">
            لكن إرسال البريد غير مُهيّأ في هذه النسخة (لا يوجد مزود SMTP مضبوط). الرابط يُسجَّل لدى إدارة
            المنصة ويمكنها تسليمه لك. عند ضبط بريد الإرسال ستصل الرسالة تلقائيًا.
          </p>
          <Link href="/login" className="btn btn-ghost btn-sm mt-4">عودة لتسجيل الدخول</Link>
        </div>
      ) : (
        <form action={requestResetAction} className="card space-y-4 p-6">
          <div>
            <label className="label" htmlFor="email">البريد الإلكتروني</label>
            <input id="email" name="email" type="email" required className="field" dir="ltr" placeholder="name@example.com" />
          </div>
          <button type="submit" className="btn btn-primary w-full">أرسل رابط الاستعادة</button>
        </form>
      )}
    </AuthShell>
  );
}
