"use client";

import { useEffect, useRef, useState } from "react";

type Msg = { id: string; role: string; content: string; created_at?: string };

export function ChatBox({
  conversationId,
  initialMessages,
  modeLabel,
  readOnly = false,
}: {
  conversationId: string;
  initialMessages: Msg[];
  modeLabel: string;
  readOnly?: boolean;
}) {
  const [messages, setMessages] = useState<Msg[]>(initialMessages);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    setNotice(null);
    setText("");
    const localId = `local-${Date.now()}`;
    setMessages((m) => [...m, { id: localId, role: "user", content }]);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conversationId, content }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.message || "تعذّر إرسال الرسالة.");
      } else if (data.message) {
        setMessages((m) => [...m, data.message]);
      }
    } catch {
      setNotice("تعذّر الاتصال بالخادم.");
    } finally {
      setBusy(false);
    }
  }

  async function copy(id: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(id);
      setTimeout(() => setCopied(null), 1500);
    } catch {}
  }

  return (
    <div className="flex h-[calc(100vh-13rem)] min-h-[420px] flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto pe-1">
        {messages.length === 0 ? (
          <div className="card p-6 text-sm muted">
            ابدأ بسؤال واضح. النمط الحالي: <span className="font-semibold">{modeLabel}</span>. اطلب خطوات عملية،
            وستحصل على إجابة تفصل بين الحقيقة والرأي والاستنتاج.
          </div>
        ) : null}

        {messages.map((m) => (
          <div key={m.id} className={m.role === "user" ? "flex justify-start" : "flex justify-end"}>
            <div
              className="max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
              style={
                m.role === "user"
                  ? { background: "var(--accent-soft)", border: "1px solid var(--border)" }
                  : { background: "var(--surface)", border: "1px solid var(--border)" }
              }
            >
              <div className="muted mb-1 text-[11px]">{m.role === "user" ? "أنت" : "بَصيرة"}</div>
              <div className="whitespace-pre-wrap">{m.content}</div>
              {m.role === "assistant" ? (
                <button type="button" onClick={() => copy(m.id, m.content)} className="muted mt-2 text-[11px] underline">
                  {copied === m.id ? "تم النسخ" : "نسخ"}
                </button>
              ) : null}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {notice ? (
        <div className="mt-3 rounded-xl px-4 py-3 text-[13px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>
          {notice}
        </div>
      ) : null}

      {readOnly ? (
        <div className="mt-3 rounded-xl px-4 py-2 text-[12px]" style={{ background: "var(--gold-soft)", border: "1px solid var(--gold)" }}>
          إرسال الرسائل مغلق في نسخة العرض: لا تُرسل أي بيانات إلى مزود خارجي قبل اعتماد الإفصاح والموافقة.
        </div>
      ) : null}
      <form onSubmit={send} className="mt-4 flex items-end gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(e);
            }
          }}
          rows={2}
          placeholder="اكتب سؤالك… (Enter للإرسال، Shift+Enter لسطر جديد)"
          className="field flex-1 resize-none"
          disabled={readOnly}
        />
        <button type="submit" className="btn btn-primary" disabled={readOnly || busy || !text.trim()}>
          {busy ? "…" : "إرسال"}
        </button>
      </form>
      <p className="muted mt-2 text-[11px]">
        لا تشارك بيانات حساسة. الإجابات توعوية، وليست فتوى شخصية أو تشخيصًا طبيًا.
      </p>
    </div>
  );
}
