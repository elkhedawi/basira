import Link from "next/link";
import { all } from "@/lib/db";
import { SECTIONS } from "@/lib/sections";
import { SectionHead } from "@/components/ui";

export const dynamic = "force-dynamic";

type Awareness = { id: string; slug: string; title: string; category: string; fact: string; source_name: string; source_ref: string | null };
type Challenge = { id: string; slug: string; title: string; goal: string; days: number };

const FEATURES = [
  { t: "مصادر ظاهرة في كل محتوى", d: "لكل مادة مرجعها ودرجة الثقة فيها، والنص الشرعي مفصول عن شرحه واجتهادات العلماء." },
  { t: "أدوات تفعل شيئًا فعلًا", d: "كل زر مربوط بوظيفة: تحليل، حفظ، تسجيل إنجاز، تقرير — لا واجهات شكلية." },
  { t: "خصوصية بالتصميم", d: "كلمات المرور مجزأة، الجلسات محمية، والنشر في المجتمع بلا اسم أو بريد ظاهر." },
  { t: "عربي أولًا", d: "دعم RTL كامل ووضع ليلي ونهاري وتجربة متجاوبة على الهاتف والتابلت." },
  { t: "تعلّم بمتابعة", d: "اختبارات بدروسها، نتائج محفوظة، ولوحة تقدم تقيس ما تحقق فعلًا لا ما تشعر به." },
  { t: "قابل للتوسع", d: "بنية تقنية جاهزة لربط مزود ذكاء اصطناعي وقاعدة بيانات إنتاج وبوابة دفع." },
];

const FAQ = [
  { q: "هل بَصيرة موقع محتوى أم منظومة أدوات؟", a: "الاثنان: مكتبة محتوى موثقة، وأدوات تفاعلية تعمل فعليًا مثل محلل المواقف وميزان القرارات والتحديات والمساعد الذكي." },
  { q: "هل يفتي المساعد أو يشخّص؟", a: "لا. المساعد لا يصدر فتوى مستقلة ولا يقدم تشخيصًا طبيًا أو نفسيًا. يعرض المعلومات والسياقات ويحيل إلى المختصين عند الحاجة." },
  { q: "من أين تأتي المعلومات؟", a: "من مصادر معلنة في صفحة المصادر: النص القرآني، الصحيحان، مراجع أكاديمية وأبحاث محكّمة ومنظمات صحية. كل بطاقة تحمل مرجعها." },
  { q: "هل بياناتي ومحادثاتي خاصة؟", a: "نعم. لا نستخدم المحادثات للإعلان، ويمكنك حذف حسابك وبياناتك. إرسال أي بيانات لمزود ذكاء اصطناعي خارجي يحتاج موافقة صريحة منك." },
  { q: "هل المجتمع مجهول فعليًا؟", a: "يظهر لكل مشارك لقب عشوائي مختلف لكل موضوع، ولا يظهر بريده أو اسمه للآخرين. الإدارة تحتفظ بسجل داخلي للتعامل مع البلاغات فقط." },
  { q: "هل يعمل بدون إنترنت؟", a: "بَصيرة تطبيق ويب قابل للتثبيت (PWA). الصفحات التي زرتها تُخزن للقراءة، والمحتوى المحفوظ يظل متاحًا دون اتصال." },
];

export default async function HomePage() {
  const today = (await all<Awareness>("SELECT * FROM awareness ORDER BY published_at DESC LIMIT 1"))[0];
  const challenges = await all<Challenge>("SELECT * FROM challenges LIMIT 3");
  const counts = {
    awareness: (await all<{ c: number }>("SELECT COUNT(*) c FROM awareness"))[0].c,
    challenges: (await all<{ c: number }>("SELECT COUNT(*) c FROM challenges"))[0].c,
    lessons: (await all<{ c: number }>("SELECT COUNT(*) c FROM lessons"))[0].c,
    sources: (await all<{ c: number }>("SELECT COUNT(*) c FROM sources"))[0].c,
  };

  return (
    <>
      <section className="relative overflow-hidden border-b" style={{ borderColor: "var(--border)" }}>
        <div className="hero-glow" aria-hidden="true" />
        <div className="wrap relative z-10 grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <span className="chip chip-gold">منظومة الوعي والتفكير والحياة العملية</span>
            <h1 className="mt-5 font-kufi text-[34px] font-bold leading-[1.25] sm:text-[44px] lg:text-[50px]">
              افهم نفسك،
              <br />
              افهم العالم،
              <br />
              <span style={{ color: "var(--gold)" }}>واعرف طريقك.</span>
            </h1>
            <p className="muted mt-5 max-w-xl text-[15px] leading-loose sm:text-base">
              بَصيرة ليست موقع مقالات. منظومة تجمع مكتبة موثقة، ومساعدًا ذكيًا بضوابط، وأدوات تحليل حقيقية
              للمواقف والقرارات، ومجتمعًا آمنًا بلا أسماء، وتحديات عملية تُقاس بالنتائج.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/signup" className="btn btn-primary">ابدأ رحلتك</Link>
              <Link href="#sections" className="btn btn-ghost">اكتشف بَصيرة</Link>
            </div>
            <div className="muted mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px]">
              <span>١٠ أقسام مترابطة</span>
              <span className="hidden h-1 w-1 rounded-full sm:block" style={{ background: "var(--gold)" }} />
              <span>مصدر معلن لكل معلومة</span>
              <span className="hidden h-1 w-1 rounded-full sm:block" style={{ background: "var(--gold)" }} />
              <span>عربي RTL بوضع ليلي</span>
            </div>
          </div>

          <div className="relative">
            <div className="card p-6 shadow-soft sm:p-7">
              <div className="flex items-center justify-between">
                <span className="eyebrow">دقيقة وعي — اليوم</span>
                <span className="chip">{today?.category ?? "وعي"}</span>
              </div>
              <h2 className="mt-3 font-kufi text-xl font-bold">{today?.title ?? "بطاقة اليوم"}</h2>
              <p className="muted mt-2 text-sm leading-relaxed line-clamp-4">{today?.fact ?? ""}</p>
              <div className="mt-4 border-t pt-3 text-xs muted" style={{ borderColor: "var(--border)" }}>
                المصدر: {today?.source_name} {today?.source_ref ? `— ${today.source_ref}` : ""}
              </div>
              <Link href="/awareness" className="btn btn-ghost btn-sm mt-4">اقرأ البطاقة كاملة ←</Link>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { v: counts.awareness, l: "بطاقة وعي" },
                { v: counts.challenges, l: "تحدي عملي" },
                { v: counts.sources, l: "مصدر موثق" },
              ].map((s) => (
                <div key={s.l} className="card p-3 text-center">
                  <div className="stat-num text-xl">{s.v}</div>
                  <div className="muted text-[11px]">{s.l}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="sections" className="wrap scroll-mt-20 py-16 sm:py-20">
        <SectionHead
          eyebrow="الأقسام"
          title="عشرة أقسام تعمل معًا"
          desc="كل قسم أداة أو مكتبة قائمة بذاتها، وكلها تتصل بملفك الشخصي وسجل تقدمك."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SECTIONS.map((s) => (
            <Link key={s.href} href={s.href} className="card card-hover group flex flex-col p-5">
              <div className="flex items-start justify-between">
                <span className="font-kufi text-sm font-bold" style={{ color: "var(--gold)" }}>{s.n}</span>
                <span className="muted text-xs transition group-hover:-translate-x-1" aria-hidden="true">←</span>
              </div>
              <h3 className="mt-3 font-kufi text-[17px] font-bold">{s.title}</h3>
              <p className="muted mt-2 text-[13px] leading-relaxed">{s.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-y py-16 sm:py-20" style={{ borderColor: "var(--border)", background: "var(--bg-alt)" }}>
        <div className="wrap">
          <SectionHead
            eyebrow="في حياتك اليومية"
            title="كيف يساعدك بَصيرة؟"
            desc="ثلاثة مواقف متكررة، وطريقة مختلفة للتعامل معها."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { t: "طالب قبل الامتحان", d: "تحدي القراءة والتركيز ١٤ يومًا، ودرس عن التسويف، ومساعد يقسم المادة إلى خطوات قابلة للتنفيذ — ثم تسجيل إنجاز يومي." },
              { t: "قرار يخص حياتك", d: "ميزان القرارات: خياراتك ومعاييرك وأوزانها، ثم مقارنة صريحة بالمخاطر والبدائل — والقرار يبقى لك." },
              { t: "سؤال محرج أو مؤلم", d: "المجتمع المجهول بلقب عشوائي، مع تصنيفات وإبلاغ وإشراف بشري، وسياسات تمنع التنمر والتشهير." },
            ].map((x, i) => (
              <article key={x.t} className="card p-6">
                <div className="rule-gold mb-4" />
                <div className="muted text-xs">موقف {["الأول", "الثاني", "الثالث"][i]}</div>
                <h3 className="mt-1 font-kufi text-lg font-bold">{x.t}</h3>
                <p className="muted mt-2 text-[13px] leading-relaxed">{x.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="المساعد الذكي" title="كيف يعمل المساعد؟" />
            <ol className="space-y-5">
              {[
                { t: "تختار النمط", d: "عام، ديني، علمي، نفسي توعوي، تفكير نقدي، أو حياة عملية." },
                { t: "تكتب سؤالك", d: "نص عربي أو إنجليزي، ويمكنك إرفاق صورة أو ملف مدعوم." },
                { t: "يُبنى الجواب على سياق ومصدر", d: "يفصل بين الحقيقة والرأي والاستنتاج، ويعرض المرجع عند توفره." },
                { t: "تحفظ أو تقيّم", d: "تحفظ المحادثة، تنسخ الإجابة، أو تقيّمها وتبلّغ عن خطأ." },
              ].map((s, i) => (
                <li key={s.t} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-kufi text-sm font-bold"
                    style={{ background: "var(--accent-soft)", color: "var(--accent)" }}>{i + 1}</span>
                  <div>
                    <div className="font-semibold">{s.t}</div>
                    <p className="muted text-[13px] leading-relaxed">{s.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="card p-6">
            <h3 className="font-kufi text-lg font-bold">ضوابط غير قابلة للتفاوض</h3>
            <ul className="mt-4 space-y-3 text-[13px]">
              {[
                "لا اختلاق مصادر أو مراجع.",
                "لا فتوى مستقلة، ولا تشخيص طبي أو نفسي.",
                "تمييز صريح بين الحقائق والآراء والاستنتاجات.",
                "إظهار المراجع عندما تكون متاحة وقابلة للتحقق.",
                "لا تُرسل بياناتك لمزود خارجي دون توضيح وموافقة.",
                "لا يوجد مفتاح API في الواجهة — كل الطلبات تمر عبر الخادم.",
              ].map((x) => (
                <li key={x} className="flex gap-2">
                  <span style={{ color: "var(--gold)" }}>◆</span>
                  <span className="muted">{x}</span>
                </li>
              ))}
            </ul>
            <Link href="/assistant" className="btn btn-primary btn-sm mt-6">افتح المساعد</Link>
          </div>
        </div>
      </section>

      <section className="border-y py-16 sm:py-20" style={{ borderColor: "var(--border)", background: "var(--bg-alt)" }}>
        <div className="wrap">
          <SectionHead
            eyebrow="دقيقة وعي"
            title="بطاقة يومية تُقرأ في دقيقة"
            desc="معلومة موثوقة، سؤال للتفكير، وتطبيق عملي واحد — مع أرشيف كامل قابل للبحث."
            action={{ href: "/awareness", label: "كل البطاقات" }}
          />
          <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
            <article className="card p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <span className="chip chip-gold">{today?.category}</span>
                <span className="muted text-xs">مصدر: {today?.source_name}</span>
              </div>
              <h3 className="mt-3 font-kufi text-2xl font-bold">{today?.title}</h3>
              <p className="mt-3 text-[15px] leading-loose">{today?.fact}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link href={`/awareness/${today?.slug}`} className="btn btn-ghost btn-sm">اقرأ التفاصيل</Link>
                <Link href="/awareness" className="btn btn-ghost btn-sm">الأرشيف</Link>
              </div>
            </article>
            <div className="grid gap-3">
              {(await all<Awareness>("SELECT * FROM awareness ORDER BY published_at DESC LIMIT 3 OFFSET 1")).map((a) => (
                <Link key={a.id} href={`/awareness/${a.slug}`} className="card card-hover p-4">
                  <div className="muted text-xs">{a.category}</div>
                  <div className="font-semibold">{a.title}</div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <SectionHead
          eyebrow="المختبر الواقعي"
          title="تحديات تُقاس بالنتائج"
          desc="مهام يومية، تسجيل إنجاز، وتقييم قبل وبعد — لا شعارات."
          action={{ href: "/lab", label: "كل التحديات" }}
        />
        <div className="grid gap-4 md:grid-cols-3">
          {challenges.map((c) => (
            <article key={c.id} className="card card-hover flex flex-col p-6">
              <div className="flex items-center justify-between">
                <span className="chip">{c.days} يومًا</span>
                <span className="muted text-xs">تحدٍّ عملي</span>
              </div>
              <h3 className="mt-3 font-kufi text-lg font-bold">{c.title}</h3>
              <p className="muted mt-2 flex-1 text-[13px] leading-relaxed">{c.goal}</p>
              <Link href={`/lab/${c.slug}`} className="btn btn-ghost btn-sm mt-4">ابدأ التحدي</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y py-16 sm:py-20" style={{ borderColor: "var(--border)", background: "var(--bg-alt)" }}>
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <div>
            <SectionHead eyebrow="المصداقية" title="المصادر ليست زينة أسفل الصفحة" />
            <p className="muted text-sm leading-loose">
              لكل مادة في بَصيرة مرجع معلن ودرجة ثقة، ونوع المصدر يحدد كيف نتعامل معه:
              النص الشرعي يُنقل كما هو مع السورة والآية أو رقم الحديث، والبحث العلمي يُذكر باسمه وسنته ومجّلته،
              والاجتهاد يُنسب لصاحبه ولا يُخلط بالنص. وما لا نستطيع توثيقه لا نقدّمه كحقيقة.
            </p>
            <Link href="/sources" className="btn btn-ghost btn-sm mt-6">سجل المصادر الكامل</Link>
          </div>
          <div className="card overflow-hidden">
            <table className="table-basic">
              <thead>
                <tr>
                  <th>النوع</th>
                  <th>طريقة التعامل</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["نص شرعي", "يُنقل بالحرف مع المرجع (سورة/آية أو رقم الحديث)"],
                  ["بحث محكّم", "اسم البحث والباحث والسنة والمجلة"],
                  ["مرجع أكاديمي", "الكتاب والمؤلف، ويُستخدم للتعريفات"],
                  ["منظمة دولية", "اسم الإرشاد وسنته ورابطه"],
                  ["اجتهاد بشري", "يُنسب لصاحبه ويُفصل عن النص"],
                ].map(([k, v]) => (
                  <tr key={k}>
                    <td className="font-semibold">{k}</td>
                    <td className="muted">{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <SectionHead eyebrow="المميزات" title="ما يميز بَصيرة" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <article key={f.t} className="card p-5">
              <h3 className="font-kufi text-[15px] font-bold">{f.t}</h3>
              <p className="muted mt-2 text-[13px] leading-relaxed">{f.d}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y py-16 sm:py-20" style={{ borderColor: "var(--border)", background: "var(--bg-alt)" }}>
        <div className="wrap max-w-3xl">
          <SectionHead eyebrow="الأسئلة الشائعة" title="أسئلة يسألها الناس أول مرة" />
          <div className="space-y-3">
            {FAQ.map((f) => (
              <details key={f.q} className="card group p-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {f.q}
                  <span className="muted transition group-open:rotate-45" aria-hidden="true">＋</span>
                </summary>
                <p className="muted mt-3 text-[13px] leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap py-16 sm:py-20">
        <div className="card relative overflow-hidden p-8 text-center sm:p-12">
          <div className="eyebrow">الخطوة الأولى</div>
          <h2 className="mt-2 font-kufi text-2xl font-bold sm:text-3xl">افهم نفسك، افهم العالم، واعرف طريقك.</h2>
          <p className="muted mx-auto mt-3 max-w-xl text-sm">
            أنشئ حسابك لتحصل على لوحة تقدم، حفظ المحتوى، ومتابعة التحديات — مجانًا وبدون إعلانات.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/signup" className="btn btn-primary">إنشاء حساب</Link>
            <Link href="/login" className="btn btn-ghost">لديّ حساب</Link>
          </div>
        </div>
      </section>
    </>
  );
}
