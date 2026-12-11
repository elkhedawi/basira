import Link from "next/link";
import { notFound } from "next/navigation";
import { all, one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { addComment, reactPost, reportContent } from "@/app/actions/tools";
import { timeAgo } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reported?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await currentUser();
  const post = await one<{ id: string; user_id: string; alias: string; category: string; title: string; body: string; created_at: string; status: string }>(
    "SELECT id,user_id,alias,category,title,body,created_at,status FROM posts WHERE id = ?", id
  );
  const isOwner = !!user && post?.user_id === user.id;
  if (!post || (post.status !== "published" && !isOwner)) notFound();

  const comments = await all<{ id: string; alias: string; body: string; created_at: string }>(
    "SELECT id,alias,body,created_at FROM comments WHERE post_id = ? AND status = 'published' ORDER BY created_at ASC", id
  );
  const reactions = (await one<{ c: number }>("SELECT COUNT(*) c FROM reactions WHERE post_id = ?", id))?.c ?? 0;
  const mine = user ? await one<{ id: string }>("SELECT id FROM reactions WHERE post_id = ? AND user_id = ?", id, user.id) : null;

  return (
    <div className="wrap max-w-3xl py-10">
      <Link href="/community" className="muted text-xs underline">← المجتمع</Link>

      {sp.reported ? (
        <div className="mt-3 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>تم إرسال البلاغ للمراجعة.</div>
      ) : null}

      <article className="card mt-4 p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs muted">
          <span className="chip">{post!.category}</span>
          <span>{post!.alias}</span>
          <span>· {timeAgo(post!.created_at)}</span>
        </div>
        <h1 className="mt-3 font-kufi text-2xl font-bold">{post!.title}</h1>
        <p className="mt-3 whitespace-pre-wrap text-[15px] leading-loose">{post!.body}</p>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          {user ? (
            <form action={reactPost}>
              <input type="hidden" name="post_id" value={id} />
              <button type="submit" className="btn btn-sm" style={{ background: mine ? "var(--gold)" : "transparent", border: "1px solid var(--border)", color: mine ? "#171104" : "var(--text)" }}>
                ◆ تأييد ({reactions})
              </button>
            </form>
          ) : <span className="muted text-xs">{reactions} تأييد</span>}

          {user ? (
            <details className="ms-auto">
              <summary className="btn btn-ghost btn-sm cursor-pointer list-none">إبلاغ</summary>
              <form action={reportContent} className="card mt-2 space-y-2 p-3">
                <input type="hidden" name="target_type" value="post" />
                <input type="hidden" name="target_id" value={id} />
                <select name="reason" className="field">
                  <option>تنمّر أو تحقير</option>
                  <option>تشهير أو بيانات شخصية</option>
                  <option>تحريض أو عنف</option>
                  <option>محتوى مخالف</option>
                  <option>أخرى</option>
                </select>
                <button type="submit" className="btn btn-primary btn-sm w-full">أرسل البلاغ</button>
              </form>
            </details>
          ) : null}
        </div>
      </article>

      <section className="mt-6">
        <h2 className="font-kufi text-lg font-bold">التعليقات ({comments.length})</h2>
        <div className="mt-3 space-y-2">
          {comments.length === 0 ? <p className="muted text-sm">لا تعليقات بعد.</p> : null}
          {comments.map((c) => (
            <div key={c.id} className="card p-4">
              <div className="muted text-xs">{c.alias} · {timeAgo(c.created_at)}</div>
              <p className="mt-1 whitespace-pre-wrap text-sm">{c.body}</p>
            </div>
          ))}
        </div>

        {user ? (
          <form action={addComment} className="card mt-4 p-4">
            <input type="hidden" name="post_id" value={id} />
            <textarea name="body" rows={3} required minLength={2} className="field" placeholder="اكتب تعليقًا مفيدًا ومحترمًا…" />
            <button type="submit" className="btn btn-primary btn-sm mt-2">تعليق</button>
          </form>
        ) : (
          <p className="muted mt-4 text-sm"><Link href={`/login?next=/community/${id}`} className="underline">سجّل الدخول</Link> للتعليق.</p>
        )}
      </section>
    </div>
  );
}
