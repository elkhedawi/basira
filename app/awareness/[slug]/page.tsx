import Link from "next/link";
import { notFound } from "next/navigation";
import { all, one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { toggleSave } from "@/app/actions/user";

export const dynamic = "force-dynamic";

type Card = { id: string; slug: string; title: string; category: string; summary: string; fact: string; question: string; action: string; source_name: string; source_ref: string | null; source_url: string | null; published_at: string };

export default async function AwarenessCardPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const card = await one<Card>("SELECT * FROM awareness WHERE slug = ?", slug);
  if (!card) notFound();
  const user = await currentUser();
  const saved = user
    ? await one<{ id: string }>("SELECT id FROM saved_items WHERE user_id = ? AND item_type = 'awareness' AND item_id = ?", user.id, card!.id)
    : null;
  const more = await all<{ slug: string; title: string }>(
    "SELECT slug,title FROM awareness WHERE id != ? ORDER BY published_at DESC LIMIT 4", card!.id
  );

  return (
    <div className="wrap max-w-3xl py-10">
      <Link href="/awareness" className="muted text-xs underline">← دقيقة وعي</Link>
      <div className="mt-3 flex items-center gap-2">
        <span className="chip chip-gold">{card!.category}</span>
        <span className="muted text-xs">{new Date(card!.published_at).toLocaleDateString("ar-EG")}</span>
      </div>
      <h1 className="mt-2 font-kufi text-2xl font-bold sm:text-3xl">{card!.title}</h1>
      <p className="muted mt-2 text-[15px] leading-loose">{card!.summary}</p>

      <section className="card mt-6 p-6">
        <h2 className="eyebrow">المعلومة</h2>
        <p className="mt-2 text-[15px] leading-loose">{card!.fact}</p>
      </section>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <section className="card p-5">
          <h2 className="eyebrow">سؤال للتفكير</h2>
          <p className="mt-2 text-sm leading-relaxed">{card!.question}</p>
        </section>
        <section className="card p-5">
          <h2 className="eyebrow">تطبيق عملي</h2>
          <p className="mt-2 text-sm leading-relaxed">{card!.action}</p>
        </section>
      </div>

      <section className="card mt-4 p-6">
        <h2 className="eyebrow">المصدر</h2>
        <p className="mt-2 text-sm font-semibold">{card!.source_name}</p>
        {card!.source_ref ? <p className="muted text-[13px]">{card!.source_ref}</p> : null}
        {card!.source_url ? (
          <a href={card!.source_url} target="_blank" rel="noopener noreferrer" className="muted mt-2 inline-block text-xs underline">فتح المصدر ↗</a>
        ) : null}
      </section>

      <div className="mt-6 flex flex-wrap gap-2">
        {user ? (
          <form action={toggleSave}>
            <input type="hidden" name="item_type" value="awareness" />
            <input type="hidden" name="item_id" value={card!.id} />
            <input type="hidden" name="title" value={card!.title} />
            <input type="hidden" name="href" value={`/awareness/${card!.slug}`} />
            <button type="submit" className="btn btn-ghost btn-sm">{saved ? "إزالة من المحفوظ" : "احفظ البطاقة"}</button>
          </form>
        ) : (
          <Link href={`/login?next=/awareness/${card!.slug}`} className="btn btn-ghost btn-sm">سجّل الدخول للحفظ</Link>
        )}
      </div>

      <section className="mt-8">
        <h2 className="font-kufi text-lg font-bold">بطاقات أخرى</h2>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {more.map((m) => (
            <Link key={m.slug} href={`/awareness/${m.slug}`} className="card p-3 text-sm">{m.title}</Link>
          ))}
        </div>
      </section>
    </div>
  );
}
