import Link from "next/link";
import { notFound } from "next/navigation";
import { all, one } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { MODE_LABELS } from "@/lib/sections";
import { ChatBox } from "@/components/chat-box";
import { deleteConversation } from "@/app/actions/assistant";
import { DEMO_READ_ONLY } from "@/lib/demo";

export const dynamic = "force-dynamic";

export default async function ConversationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ reported?: string }>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const user = await requireUser(`/assistant/${id}`);
  const conv = await one<{ id: string; title: string; mode: string }>(
    "SELECT id,title,mode FROM conversations WHERE id = ? AND user_id = ?", id, user.id
  );
  if (!conv) notFound();

  const messages = await all<{ id: string; role: string; content: string; created_at: string }>(
    "SELECT id,role,content,created_at FROM messages WHERE conversation_id = ? ORDER BY created_at ASC", conv!.id
  );

  return (
    <div className="wrap py-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/assistant" className="muted text-xs underline">← كل المحادثات</Link>
          <h1 className="mt-1 font-kufi text-xl font-bold">{conv!.title}</h1>
          <p className="muted text-xs">النمط: {MODE_LABELS[conv!.mode] ?? conv!.mode}</p>
        </div>
        <form action={deleteConversation}>
          <input type="hidden" name="id" value={conv!.id} />
          <button type="submit" className="btn btn-ghost btn-sm">حذف المحادثة</button>
        </form>
      </div>

      {sp.reported ? (
        <div className="mb-4 rounded-xl px-4 py-2 text-[13px]" style={{ background: "var(--accent-soft)", border: "1px solid var(--accent)" }}>
          تم إرسال البلاغ للمراجعة.
        </div>
      ) : null}

      <ChatBox
        conversationId={conv!.id}
        modeLabel={MODE_LABELS[conv!.mode] ?? conv!.mode}
        readOnly={DEMO_READ_ONLY}
        initialMessages={messages.map((m) => ({ id: m.id, role: m.role, content: m.content }))}
      />
    </div>
  );
}
