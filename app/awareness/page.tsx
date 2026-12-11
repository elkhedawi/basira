import Link from "next/link";
import { all } from "@/lib/db";
import { SectionHead, Empty } from "@/components/ui";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "دقيقة وعي" };

type Card = { id: string; slug: string; title: string; category: string; summary: string; source_name: string; published_at: string };

export default async function AwarenessPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const cat = sp.cat?.trim() || "";
  const q = sp.q?.trim() || "";

  const categories = await all<{ category: string }>("SELECT DISTINCT category FROM awareness ORDER BY category");
  const cards = await all<Card>(
    `SELECT id,slug,title,category,summary,source_name,published_at FROM awareness
     WHERE (? = '' OR category = ?) AND (? = '' OR title LIKE ? OR summary LIKE ?)
     ORDER BY published_at DESC`,
    cat, cat, q, `%${q}%`, `%${q}%`
  );

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="دقيقة وعي"
        title="بطاقة واحدة كل يوم"
        desc="معلومة موثقة، سؤال للتفكير، وتطبيق عملي. أرشيف كامل قابل للبحث."
      />

      <form className="mb-5 flex flex-wrap gap-2" action="/awareness">
        <input name="q" defaultValue={q} className="field flex-1" placeholder="ابحث في البطاقات…" />
        <button type="submit" className="btn btn-ghost btn-sm">بحث</button>
      </form>

      <div className="mb-5 flex flex-wrap gap-2">
        <Link href="/awareness" className="chip" style={!cat ? { borderColor: "var(--gold)", color: "var(--text)" } : undefined}>الكل</Link>
        {categories.map((c) => (
          <Link key={c.category} href={`/awareness?cat=${encodeURIComponent(c.category)}`} className="chip" style={cat === c.category ? { borderColor: "var(--gold)", color: "var(--text)" } : undefined}>
            {c.category}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.length === 0 ? <Empty>لا نتائج.</Empty> : null}
        {cards.map((c) => (
          <Link key={c.id} href={`/awareness/${c.slug}`} className="card card-hover flex flex-col p-5">
            <div className="flex items-center justify-between">
              <span className="chip">{c.category}</span>
              <span className="muted text-[11px]">{timeAgo(c.published_at)}</span>
            </div>
            <h2 className="mt-3 font-kufi text-[17px] font-bold">{c.title}</h2>
            <p className="muted mt-2 flex-1 text-[13px] leading-relaxed">{c.summary}</p>
            <div className="muted mt-3 border-t pt-2 text-[11px]" style={{ borderColor: "var(--border)" }}>المصدر: {c.source_name}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
