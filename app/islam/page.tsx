import Link from "next/link";
import { all } from "@/lib/db";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "الدين والحياة" };

type Item = { id: string; kind: string; title: string; text: string; reference: string; url: string | null; explanation: string; category: string };

const KINDS = [
  { id: "all", label: "الكل" },
  { id: "quran", label: "القرآن" },
  { id: "hadith", label: "الحديث" },
  { id: "value", label: "قواعد وقيم" },
];

export default async function IslamPage({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const sp = await searchParams;
  const kind = KINDS.some((k) => k.id === sp.kind) ? sp.kind! : "all";
  const items = kind === "all"
    ? await all<Item>("SELECT * FROM islam_items ORDER BY CASE kind WHEN 'quran' THEN 0 WHEN 'hadith' THEN 1 ELSE 2 END")
    : await all<Item>("SELECT * FROM islam_items WHERE kind = ?", kind);

  return (
    <div className="wrap py-10">
      <SectionHead
        eyebrow="الدين والحياة"
        title="النص أولًا، ثم الشرح"
        desc="ننقل النص الشرعي بمرجعه، ونفصل بينه وبين شرح العلماء واجتهاداتهم. لا فتاوى مُصنّعة ولا أحاديث بلا تخريج."
      />

      <div className="mb-6 rounded-xl p-4 text-[13px] leading-relaxed" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
        <strong>منهج العرض:</strong> النص الشرعي يُنقل بالحرف مع السورة والآية أو رقم الحديث. الشرح توجيه عام، وليس فتوى لحالة شخصية.
        في المسائل الشخصية اسأل أهل العلم الموثوقين في بلدك.
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {KINDS.map((k) => (
          <Link key={k.id} href={k.id === "all" ? "/islam" : `/islam?kind=${k.id}`} className="chip" style={kind === k.id ? { borderColor: "var(--gold)", color: "var(--text)" } : undefined}>
            {k.label}
          </Link>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {items.length === 0 ? <Empty>لا عناصر في هذا التصنيف.</Empty> : null}
        {items.map((it) => (
          <article key={it.id} className="card p-6">
            <div className="flex items-center justify-between">
              <span className="chip chip-gold">{it.kind === "quran" ? "نص قرآني" : it.kind === "hadith" ? "حديث" : "قاعدة"}</span>
              <span className="muted text-xs">{it.category}</span>
            </div>
            <h2 className="mt-3 font-kufi text-lg font-bold">{it.title}</h2>
            <p className="mt-3 font-naskh text-[17px] leading-loose">{it.text}</p>
            <p className="muted mt-3 text-xs">{it.reference}</p>
            <p className="mt-3 border-t pt-3 text-[13px] leading-relaxed" style={{ borderColor: "var(--border)" }}>{it.explanation}</p>
            {it.url ? (
              <a href={it.url} target="_blank" rel="noopener noreferrer" className="muted mt-3 inline-block text-xs underline">
                المصدر الأصلي ↗
              </a>
            ) : null}
          </article>
        ))}
      </div>
    </div>
  );
}
