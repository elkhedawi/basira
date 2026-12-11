import Link from "next/link";
import { DEMO_READ_ONLY } from "@/lib/demo";
import { all } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { createPost } from "@/app/actions/tools";
import { POST_CATEGORIES, timeAgo } from "@/lib/format";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "المجتمع المجهول" };

type Post = { id: string; user_id: string; alias: string; category: string; title: string; body: string; status: string; created_at: string; comments: number; reactions: number };

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; posted?: string; error?: string; reported?: string }>;
}) {
  const sp = await searchParams;
  const user = await currentUser();
  const cat = sp.cat && POST_CATEGORIES.includes(sp.cat) ? sp.cat : null;

  const posts = await all<Post>(
    `SELECT p.id, p.user_id, p.alias, p.category, p.title, p.body, p.status, p.created_at,
       (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id AND c.status='published') AS comments,
       (SELECT COUNT(*) FROM reactions r WHERE r.post_id = p.id) AS reactions
     FROM posts p WHERE (p.status = 'published' OR p.user_id = ?) ${cat ? "AND p.category = ?" : ""}
     ORDER BY p.created_at DESC LIMIT 30`,
    ...(cat ? [user?.id ?? "", cat] : [user?.id ?? ""])
  );

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="المجتمع المجهول"
        title="اسأل بلا اسم"
        desc="لكل مشاركة لقب عشوائي مختلف. لا يظهر بريدك أو اسمك لأحد، والإدارة تتعامل مع البلاغات فقط."
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div>
          {sp.posted === "pending" ? (
            <div className="mb-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>تم استلام سؤالك بلقب مجهول، وهو الآن في طابور المراجعة وسيظهر بعد موافقة مشرف.</div>
          ) : sp.posted ? (
            <div className="mb-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>تم نشر سؤالك بلقب مجهول.</div>
          ) : null}
          {sp.error ? (
            <div className="mb-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>{sp.error}</div>
          ) : null}

          <div className="mb-4 flex flex-wrap gap-2">
            <Link href="/community" className="chip" style={!cat ? { borderColor: "var(--gold)", color: "var(--text)" } : undefined}>الكل</Link>
            {POST_CATEGORIES.map((c) => (
              <Link key={c} href={`/community?cat=${encodeURIComponent(c)}`} className="chip" style={cat === c ? { borderColor: "var(--gold)", color: "var(--text)" } : undefined}>
                {c}
              </Link>
            ))}
          </div>

          <div className="space-y-3">
            {posts.length === 0 ? <Empty>لا مشاركات في هذا التصنيف بعد.</Empty> : null}
            {posts.map((p) => (
              <article key={p.id} className="card p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs muted">
                  <span className="chip">{p.category}</span>
                  <span>{p.alias}</span>
                  <span>· {timeAgo(p.created_at)}</span>
                </div>
                {p.status !== "published" ? (
                  <div className="mt-2 rounded-lg px-2 py-1 text-[11px]" style={{ background: "var(--gold-soft)" }}>
                    قيد المراجعة — لا يظهر للآخرين حتى يوافق مشرف.
                  </div>
                ) : null}
                <h2 className="mt-2 font-kufi text-lg font-bold">
                  <Link href={`/community/${p.id}`}>{p.title}</Link>
                </h2>
                <p className="muted mt-2 line-clamp-3 text-[13px] leading-relaxed">{p.body}</p>
                <div className="mt-3 flex items-center gap-4 text-xs muted">
                  <span>{p.comments} تعليق</span>
                  <span>{p.reactions} تأييد</span>
                  <Link href={`/community/${p.id}`} className="underline">اقرأ</Link>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h2 className="font-kufi font-bold">شارك سؤالك</h2>
            {user ? (
              <div>
              <div className="mt-3 rounded-lg px-3 py-2 text-[12px]" style={{ background: "var(--gold-soft)" }}>النشر مغلق في نسخة العرض.</div>
              <form action={createPost} className="mt-3 space-y-3">
                <select name="category" className="field">
                  {POST_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input name="title" required minLength={5} className="field" placeholder="عنوان السؤال" />
                <textarea name="body" required minLength={10} rows={4} className="field" placeholder="اكتب التفاصيل… لا تضع اسمك أو رقمك." />
                <button type="submit" className="btn btn-primary w-full" disabled={DEMO_READ_ONLY}>النشر مغلق في نسخة العرض</button>
              </form>
              </div>
            ) : (
              <p className="muted mt-2 text-[13px]">
                <Link href="/login?next=/community" className="underline">سجّل الدخول</Link> لتشارك بسؤال مجهول.
              </p>
            )}
          </div>

          <div className="card p-5">
            <h2 className="font-kufi font-bold">سياسة المجتمع</h2>
            <ul className="muted mt-3 space-y-2 text-[12px] leading-relaxed">
              <li>◆ لا تنمّر ولا تشهير ولا تحريض.</li>
              <li>◆ لا نشر بيانات شخصية لأحد.</li>
              <li>◆ البلاغات تُراجع بشريًا وقد تُخفى المشاركة.</li>
              <li>◆ في حالات الخطر الحقيقية: اتصل بالجهة المختصة أو بالطوارئ.</li>
            </ul>
          </div>

          <div className="card p-5">
            <h2 className="font-kufi font-bold">شفافية</h2>
            <p className="muted mt-2 text-[12px] leading-relaxed">
              المشاركات الظاهرة هنا بيانات تجريبية أُنشئت مع تهيئة المنصة لتوضيح الشكل، وتُحذف من لوحة الإدارة عند بدء الاستخدام الحقيقي.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
