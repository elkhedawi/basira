import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { MODES, MODE_LABELS } from "@/lib/sections";
import { createConversation, grantAiConsent, revokeAiConsent } from "@/app/actions/assistant";
import { aiConfig } from "@/lib/ai";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "المساعد الذكي" };

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const sp = await searchParams;
  const user = await currentUser();
  const cfg = await aiConfig();

  if (!user) {
    return (
      <div className="wrap py-12">
        <SectionHead
          eyebrow="المساعد الذكي"
          title="ستة أنماط، وضوابط واحدة"
          desc="سجّل الدخول لتبدأ محادثة محفوظة وقابلة للبحث، مع سجل تقييم للإجابات."
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {MODES.map((m) => (
            <div key={m.id} className="card p-5">
              <h3 className="font-kufi font-bold">{m.label}</h3>
              <p className="muted mt-2 text-[13px] leading-relaxed">
                {m.id === "general" && "أسئلة عامة، شرح، وتلخيص بخطوات عملية."}
                {m.id === "religious" && "النص الشرعي ومرجعه، دون فتوى شخصية."}
                {m.id === "science" && "منهج تجريبي، وحدود الأدلة ودرجة اليقين."}
                {m.id === "psych" && "توعية نفسية بلا تشخيص، وإحالة للمختص عند الحاجة."}
                {m.id === "critical" && "تحليل الحجج والمغالطات والتحيزات."}
                {m.id === "life" && "تحويل الكلام إلى خطة صغيرة قابلة للتنفيذ."}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex gap-2">
          <Link href="/login?next=/assistant" className="btn btn-primary">دخول لبدء محادثة</Link>
          <Link href="/signup" className="btn btn-ghost">إنشاء حساب</Link>
        </div>
      </div>
    );
  }

  const q = (sp.q || "").trim();
  const conversations = q
    ? await all<{ id: string; title: string; mode: string; updated_at: string }>(
        "SELECT id,title,mode,updated_at FROM conversations WHERE user_id = ? AND title LIKE ? ORDER BY updated_at DESC",
        user.id, `%${q}%`
      )
    : await all<{ id: string; title: string; mode: string; updated_at: string }>(
        "SELECT id,title,mode,updated_at FROM conversations WHERE user_id = ? ORDER BY updated_at DESC",
        user.id
      );

  return (
    <div className="wrap py-10">
      <SectionHead eyebrow="المساعد الذكي" title="محادثاتك" desc="كل محادثة تحمل نمطها، ويمكنك البحث داخلها وحذفها في أي وقت." />

      {!user.ai_consent_at ? (
        <div className="mb-6 card p-5" style={{ borderColor: "var(--gold)" }}>
          <h2 className="font-kufi font-bold">إفصاح وموافقة قبل الإرسال</h2>
          <p className="muted mt-2 text-[13px] leading-relaxed">
            لما تبعت رسالة، نصها وسياق المحادثة (آخر الرسائل) بيتحوّلوا لمزود ذكاء اصطناعي خارجي عشان يولّد الرد.
            مش بنبعت اسمك ولا بريدك ولا أي بيانات من حسابك غير نص المحادثة. تقدر تلغي الموافقة في أي وقت، ووقتها المساعد بيقف فورًا.
          </p>
          <form action={grantAiConsent} className="mt-3 flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-[13px]">
              <input type="checkbox" name="agree" required />
              أوافق على إرسال نص المحادثة إلى المزود لتوليد الرد
            </label>
            <button type="submit" className="btn btn-primary btn-sm">أوافق وأفعّل المساعد</button>
          </form>
        </div>
      ) : (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl px-4 py-2 text-[12px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          <span>موافقتك على إرسال نص المحادثة للمزود مسجّلة ({new Date(user.ai_consent_at).toLocaleDateString("ar-EG")}).</span>
          <form action={revokeAiConsent}>
            <button type="submit" className="muted text-[12px] underline">إلغاء الموافقة</button>
          </form>
        </div>
      )}

      {!cfg.configured ? (
        <div className="mb-6 rounded-xl p-4 text-[13px] leading-relaxed" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>
          <strong>المزود غير مربوط في هذه النسخة.</strong> الواجهة والسجل يعملان، لكن توليد الردود يحتاج مفتاح
          مزود ذكاء اصطناعي على الخادم. أضف <code>AI_API_KEY</code> و<code>AI_MODEL</code> في متغيرات البيئة،
          أو اضبط المزود من لوحة الإدارة. لا يوجد أي مفتاح في الواجهة الأمامية.
        </div>
      ) : (
        <div className="mb-6 rounded-xl p-4 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          المزود مربوط: {cfg.provider} — الموديل {cfg.model}.
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          <form className="mb-4 flex gap-2" action="/assistant">
            <input name="q" defaultValue={q} className="field flex-1" placeholder="ابحث في عناوين المحادثات…" />
            <button className="btn btn-ghost btn-sm" type="submit">بحث</button>
          </form>
          <div className="space-y-2">
            {conversations.length === 0 ? <Empty>لا محادثات بعد. اختر نمطًا وابدأ من اليمين.</Empty> : null}
            {conversations.map((c) => (
              <Link key={c.id} href={`/assistant/${c.id}`} className="card card-hover flex items-center justify-between p-4">
                <div>
                  <div className="font-semibold">{c.title}</div>
                  <div className="muted text-xs">{MODE_LABELS[c.mode] ?? c.mode}</div>
                </div>
                <span className="muted text-xs">←</span>
              </Link>
            ))}
          </div>
        </div>

        <aside className="card h-fit p-5">
          <h2 className="font-kufi font-bold">محادثة جديدة</h2>
          <form action={createConversation} className="mt-3 space-y-3">
            <div>
              <label className="label" htmlFor="mode">النمط</label>
              <select id="mode" name="mode" className="field">
                {MODES.map((m) => (
                  <option key={m.id} value={m.id}>{m.label}</option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn btn-primary w-full" disabled={DEMO_READ_ONLY}>{DEMO_READ_ONLY ? "إنشاء المحادثات مغلق في نسخة العرض" : "إنشاء محادثة"}</button>
          </form>
          <div className="muted mt-4 border-t pt-4 text-[12px] leading-relaxed" style={{ borderColor: "var(--border)" }}>
            ضوابط ثابتة: لا اختلاق مصادر، لا فتوى مستقلة، لا تشخيص طبي أو نفسي، وتمييز صريح بين الحقيقة والرأي والاستنتاج.
          </div>
        </aside>
      </div>
    </div>
  );
}
