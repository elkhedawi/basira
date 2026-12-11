import { NextResponse } from "next/server";
import { one, run, uid, nowIso } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { aiConfig, chatComplete } from "@/lib/ai";
import { rateLimit } from "@/lib/rate-limit";
import { DEMO_READ_ONLY } from "@/lib/demo";

export async function POST(req: Request) {
  if (DEMO_READ_ONLY) {
    return NextResponse.json({ error: "demo_read_only", message: "نسخة العرض للقراءة فقط: إرسال الرسائل إلى مزود AI مغلق." }, { status: 403 });
  }
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const rl = rateLimit(`assistant:${user.id}`, 20, 60_000);
  if (!rl.ok) return NextResponse.json({ error: "rate_limited", message: "طلبات كثيرة. انتظر دقيقة." }, { status: 429 });

  const body = (await req.json().catch(() => null)) as { conversationId?: string; content?: string } | null;
  const conversationId = body?.conversationId ?? "";
  const content = (body?.content ?? "").trim();
  if (!conversationId || !content) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  if (content.length > 4000) return NextResponse.json({ error: "too_long", message: "الرسالة أطول من الحد." }, { status: 400 });

  if (!user.ai_consent_at) {
    return NextResponse.json(
      {
        error: "consent_required",
        message:
          "قبل إرسال أي رسالة، لازم توافق على الإفصاح: نص رسالتك وسياق المحادثة يُرسلان إلى مزود ذكاء اصطناعي خارجي لتوليد الرد. تقدر توافق أو تلغي من صفحة المساعد.",
      },
      { status: 403 }
    );
  }

  const conv = await one<{ id: string; mode: string }>(
    "SELECT id, mode FROM conversations WHERE id = ? AND user_id = ?", conversationId, user.id
  );
  if (!conv) return NextResponse.json({ error: "not_found" }, { status: 404 });

  await run("INSERT INTO messages (id,conversation_id,role,content,created_at) VALUES (?,?, 'user', ?, ?)", uid("msg_"), conv.id, content, nowIso());
  await run("UPDATE conversations SET updated_at = ? WHERE id = ?", nowIso(), conv.id);

  const cfg = await aiConfig();
  if (!cfg.configured) {
    return NextResponse.json(
      {
        error: "ai_not_configured",
        message:
          "المساعد غير مربوط بمزود ذكاء اصطناعي في هذه النسخة. أُرسلت رسالتك وحُفظت، لكن لا يوجد نموذج يولّد ردًا. " +
          "للتشغيل: أضف AI_API_KEY (وAI_BASE_URL/AI_MODEL عند الحاجة) في متغيرات بيئة الخادم، أو اضبط المزود من لوحة الإدارة.",
      },
      { status: 503 }
    );
  }

  const history = [
    ...(await (await import("@/lib/db")).all<{ role: "user" | "assistant"; content: string }>(
      "SELECT role, content FROM messages WHERE conversation_id = ? AND role IN ('user','assistant') ORDER BY created_at ASC LIMIT 20",
      conv.id
    )),
  ];

  try {
    const answer = await chatComplete(conv.mode, history, cfg);
    const id = uid("msg_");
    await run("INSERT INTO messages (id,conversation_id,role,content,created_at) VALUES (?,?, 'assistant', ?, ?)", id, conv.id, answer, nowIso());
    await run("UPDATE conversations SET updated_at = ? WHERE id = ?", nowIso(), conv.id);
    return NextResponse.json({ ok: true, message: { id, role: "assistant", content: answer } });
  } catch (err) {
    return NextResponse.json(
      { error: "provider_error", message: "تعذّر الوصول لمزود الذكاء الاصطناعي. تحقّق من المفتاح والموديل والشبكة.", detail: String((err as any)?.message || err).slice(0, 400) },
      { status: 502 }
    );
  }
}
