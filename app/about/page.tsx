import Link from "next/link";

export const metadata = { title: "عن بصيرة" };

export default function AboutPage() {
  return (
    <div className="wrap max-w-3xl py-10">
      <div className="eyebrow">عن المنصة</div>
      <h1 className="mt-1 font-kufi text-2xl font-bold sm:text-3xl">بَصيرة — منظومة للوعي والتفكير والحياة العملية</h1>
      <p className="muted mt-3 text-[15px] leading-loose">
        بَصيرة ليست موقع مقالات، ولا مجرد واجهة جميلة. هي محاولة لبناء أدوات تُستخدم فعلًا: مكتبة موثقة،
        أدوات تحليل قرارات ومواقف، تحديات تُقاس بالنتائج، ومجتمع آمن بلا أسماء.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {[
          ["الشعار", "افهم نفسك، افهم العالم، واعرف طريقك."],
          ["المبدأ الأول", "لا محتوى بلا مصدر، ولا استنتاج يُقدَّم كحقيقة."],
          ["المبدأ الثاني", "أدوات تعمل، لا أزرار شكلية."],
          ["المبدأ الثالث", "الخصوصية حق، لا ميزة مدفوعة."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5">
            <div className="eyebrow">{t}</div>
            <p className="mt-2 text-[14px] leading-relaxed">{d}</p>
          </div>
        ))}
      </div>

      <section className="card mt-6 p-6">
        <h2 className="font-kufi font-bold">ما الذي يعمل الآن فعلًا؟</h2>
        <ul className="muted mt-3 space-y-2 text-[13px] leading-relaxed">
          <li>◆ حسابات: تسجيل، دخول، استعادة كلمة مرور، إدارة جلسات، حذف حساب.</li>
          <li>◆ لوحة مستخدم: أهداف، عادات، محفوظات، تقدم، سؤال اليوم.</li>
          <li>◆ أدوات: محلل مواقف (ورقة موجّهة)، ميزان قرارات حسابي، تحليل ادعاء، سجل وقت شاشة.</li>
          <li>◆ محتوى موثق: بطاقات وعي، دروس تفكير نقدي باختبارات، مكتبة دينية بمراجع.</li>
          <li>◆ تحديات: انضمام، تسجيل أيام، تقييم قبل وبعد.</li>
          <li>◆ مجتمع مجهول: نشر، تعليق، تأييد، إبلاغ، إشراف من لوحة الإدارة.</li>
          <li>◆ لوحة إدارة: مستخدمون وصلاحيات، محتوى، بلاغات، سجل أمان.</li>
        </ul>
        <h2 className="font-kufi mt-5 font-bold">ما يحتاج خدمة خارجية؟</h2>
        <ul className="muted mt-2 space-y-2 text-[13px] leading-relaxed">
          <li>◆ توليد ردود المساعد الذكي: يحتاج مفتاح مزود AI على الخادم.</li>
          <li>◆ تحقق البريد واستعادة كلمة المرور بالبريد: يحتاج مزود SMTP.</li>
          <li>◆ الاشتراكات المدفوعة: تحتاج بوابة دفع.</li>
          <li>◆ رفع الملفات والصور: يحتاج تخزين كائنات.</li>
        </ul>
        <p className="muted mt-4 text-[12px]">لا ندّعي أن هذه الخدمات تعمل قبل ربطها.</p>
      </section>

      <div className="mt-6 flex gap-2">
        <Link href="/signup" className="btn btn-primary">ابدأ رحلتك</Link>
        <Link href="/sources" className="btn btn-ghost">المصادر</Link>
      </div>
    </div>
  );
}
