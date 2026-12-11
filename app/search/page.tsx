import Link from "next/link";
import { all } from "@/lib/db";
import { SectionHead, Empty } from "@/components/ui";

export const dynamic = "force-dynamic";
export const metadata = { title: "البحث الشامل" };

type Hit = { type: string; title: string; excerpt: string; href: string };

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const type = sp.type || "all";
  const like = `%${q}%`;

  let hits: Hit[] = [];
  if (q.length >= 2) {
    const want = (t: string) => type === "all" || type === t;
    if (want("awareness")) {
      hits.push(...(await all<Hit>(
        `SELECT 'بطاقة وعي' AS type, title, substr(fact,1,160) AS excerpt, '/awareness/' || slug AS href
         FROM awareness WHERE title LIKE ? OR fact LIKE ? OR summary LIKE ? LIMIT 10`, like, like, like
      )));
    }
    if (want("lesson")) {
      hits.push(...(await all<Hit>(
        `SELECT 'درس' AS type, title, substr(summary,1,160) AS excerpt, '/critical-thinking/' || slug AS href
         FROM lessons WHERE title LIKE ? OR body LIKE ? LIMIT 10`, like, like
      )));
    }
    if (want("islam")) {
      hits.push(...(await all<Hit>(
        `SELECT 'مكتبة دينية' AS type, title, substr(text,1,160) AS excerpt, '/islam' AS href
         FROM islam_items WHERE title LIKE ? OR text LIKE ? OR explanation LIKE ? LIMIT 10`, like, like, like
      )));
    }
    if (want("challenge")) {
      hits.push(...(await all<Hit>(
        `SELECT 'تحدٍّ' AS type, title, substr(goal,1,160) AS excerpt, '/lab/' || slug AS href
         FROM challenges WHERE title LIKE ? OR goal LIKE ? LIMIT 10`, like, like
      )));
    }
    if (want("community")) {
      hits.push(...(await all<Hit>(
        `SELECT 'مشاركة مجتمع' AS type, title, substr(body,1,160) AS excerpt, '/community/' || id AS href
         FROM posts WHERE status='published' AND (title LIKE ? OR body LIKE ?) LIMIT 10`, like, like
      )));
    }
    if (want("source")) {
      hits.push(...(await all<Hit>(
        `SELECT 'مصدر' AS type, name AS title, note AS excerpt, '/sources' AS href
         FROM sources WHERE name LIKE ? OR note LIKE ? LIMIT 10`, like, like
      )));
    }
  }

  const TYPES = [
    { id: "all", label: "الكل" },
    { id: "awareness", label: "دقيقة وعي" },
    { id: "lesson", label: "الدروس" },
    { id: "islam", label: "المكتبة الدينية" },
    { id: "challenge", label: "التحديات" },
    { id: "community", label: "المجتمع" },
    { id: "source", label: "المصادر" },
  ];

  return (
    <div className="wrap max-w-4xl py-10">
      <SectionHead eyebrow="البحث" title="ابحث في كل المنصة" desc="بطاقات الوعي، الدروس، المكتبة الدينية، التحديات، المجتمع، والمصادر." />

      <form action="/search" className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} className="field flex-1" placeholder="اكتب كلمة أو عبارة…" />
        <select name="type" defaultValue={type} className="field w-auto">
          {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
        </select>
        <button type="submit" className="btn btn-primary btn-sm">بحث</button>
      </form>

      <div className="mt-6">
        {q.length < 2 ? (
          <Empty>اكتب حرفين على الأقل لبدء البحث.</Empty>
        ) : hits.length === 0 ? (
          <Empty>لا نتائج مطابقة لـ«{q}».</Empty>
        ) : (
          <>
            <p className="muted mb-3 text-xs">{hits.length} نتيجة</p>
            <div className="space-y-2">
              {hits.map((h, i) => (
                <Link key={i} href={h.href} className="card card-hover block p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{h.title}</span>
                    <span className="chip">{h.type}</span>
                  </div>
                  <p className="muted mt-1 line-clamp-2 text-[13px]">{h.excerpt}</p>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
