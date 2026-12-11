"use server";

import { guardDemo } from "@/lib/demo";

import { redirect } from "next/navigation";
import { one, run, uid, nowIso, audit } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { MODE_LABELS } from "@/lib/sections";

export async function createConversation(fd: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login?next=/assistant");
  const mode = String(fd.get("mode") || "general");
  const id = uid("cnv_");
  await run(
    "INSERT INTO conversations (id,user_id,title,mode,created_at,updated_at) VALUES (?,?,?,?,?,?)",
    id, user.id, `محادثة ${MODE_LABELS[mode] ?? "عامة"}`, mode, nowIso(), nowIso()
  );
  redirect(`/assistant/${id}`);
}

export async function deleteConversation(fd: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  await run("DELETE FROM conversations WHERE id = ? AND user_id = ?", String(fd.get("id") || ""), user.id);
  redirect("/assistant");
}

export async function rateMessage(fd: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  const messageId = String(fd.get("message_id") || "");
  const rating = Number(fd.get("rating") || 0);
  const convId = String(fd.get("conversation_id") || "");
  const owns = await one<{ id: string }>(
    "SELECT m.id FROM messages m JOIN conversations c ON c.id = m.conversation_id WHERE m.id = ? AND c.user_id = ?",
    messageId, user.id
  );
  if (owns) await run("UPDATE messages SET rating = ? WHERE id = ?", rating, messageId);
  redirect(`/assistant/${convId}`);
}

export async function reportAnswer(fd: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  const convId = String(fd.get("conversation_id") || "");
  const messageId = String(fd.get("message_id") || "");
  await run(
    "INSERT INTO reports (id,target_type,target_id,reporter_id,reason,status,created_at) VALUES (?,?,?,?,?, 'open', ?)",
    uid("rpt_"), "message", messageId, user.id, String(fd.get("reason") || "إجابة غير دقيقة"), nowIso()
  );
  redirect(`/assistant/${convId}?reported=1`);
}

export async function grantAiConsent(fd: FormData) {
  const user = await currentUser();
  if (!user) redirect("/login?next=/assistant");
  const agree = String(fd.get("agree") || "");
  if (agree !== "on") redirect("/assistant?consent=required");
  await run("UPDATE users SET ai_consent_at = ? WHERE id = ?", nowIso(), user.id);
  await audit(user.id, "ai_consent_granted");
  redirect("/assistant?consent=ok");
}

export async function revokeAiConsent() {
  const user = await currentUser();
  if (!user) redirect("/login?next=/assistant");
  await run("UPDATE users SET ai_consent_at = NULL WHERE id = ?", user.id);
  await audit(user.id, "ai_consent_revoked");
  redirect("/assistant?consent=revoked");
}
