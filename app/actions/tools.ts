"use server";

import { guardDemo } from "@/lib/demo";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { one, run, uid, nowIso, audit, setSetting, setting } from "@/lib/db";
import { currentUser, requireRole } from "@/lib/auth";
import { setSecret, clearSecret } from "@/lib/secrets";

const ALIAS_A = ["نسر", "قمر", "بحر", "ظل", "نجم", "ريح", "صقر", "فجر", "غيم", "نهر", "سراج", "ندى"];
const ALIAS_B = ["هادئ", "صادق", "متأمل", "باحث", "صبور", "واثق", "حكيم", "شجاع", "رصين", "يقظ"];

function makeAlias() {
  const a = ALIAS_A[Math.floor(Math.random() * ALIAS_A.length)];
  const b = ALIAS_B[Math.floor(Math.random() * ALIAS_B.length)];
  const n = Math.floor(Math.random() * 90 + 10);
  return `${a} ${b} ${n}`;
}

async function me() {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function saveDecision(fd: FormData) {
  const user = await me();
  const title = String(fd.get("title") || "").trim();
  const payload = String(fd.get("payload") || "{}");
  if (title.length < 2) redirect("/decisions?error=" + encodeURIComponent("اكتب عنوان القرار."));
  const id = uid("dec_");
  await run("INSERT INTO decisions (id,user_id,title,payload,created_at) VALUES (?,?,?,?,?)", id, user.id, title, payload, nowIso());
  redirect(`/decisions/${id}`);
}

export async function saveAnalysis(fd: FormData) {
  const user = await me();
  const situation = String(fd.get("situation") || "").trim();
  const payload = String(fd.get("payload") || "{}");
  if (situation.length < 10) redirect("/analyzer?error=" + encodeURIComponent("اكتب الموقف بتفصيل أكبر (١٠ أحرف على الأقل)."));
  const id = uid("ana_");
  await run("INSERT INTO analyses (id,user_id,situation,payload,created_at) VALUES (?,?,?,?,?)", id, user.id, situation, payload, nowIso());
  redirect(`/analyzer/${id}`);
}

export async function createPost(fd: FormData) {
  const user = await me();
  const category = String(fd.get("category") || "عام");
  const title = String(fd.get("title") || "").trim();
  const body = String(fd.get("body") || "").trim();
  if (title.length < 5 || body.length < 10) {
    redirect("/community?error=" + encodeURIComponent("العنوان والنص قصيران جدًا."));
  }
  const moderation = await setting("post_moderation") || "review";
  const status = moderation === "auto" ? "published" : "pending";
  await run(
    "INSERT INTO posts (id,user_id,alias,category,title,body,status,created_at) VALUES (?,?,?,?,?,?,?,?)",
    uid("pst_"), user.id, makeAlias(), category, title, body, status, nowIso()
  );
  await audit(user.id, "post_created", { status });
  revalidatePath("/community");
  redirect(`/community?posted=${status}`);
}

export async function addComment(fd: FormData) {
  const user = await me();
  const postId = String(fd.get("post_id") || "");
  const body = String(fd.get("body") || "").trim();
  if (body.length < 2) redirect(`/community/${postId}`);
  await run("INSERT INTO comments (id,post_id,user_id,alias,body,status,created_at) VALUES (?,?,?,?,?, 'published', ?)", uid("cmt_"), postId, user.id, makeAlias(), body, nowIso());
  revalidatePath(`/community/${postId}`);
  redirect(`/community/${postId}`);
}

export async function reactPost(fd: FormData) {
  const user = await me();
  const postId = String(fd.get("post_id") || "");
  const existing = await one<{ id: string }>("SELECT id FROM reactions WHERE post_id = ? AND user_id = ?", postId, user.id);
  if (existing) await run("DELETE FROM reactions WHERE id = ?", existing.id);
  else await run("INSERT INTO reactions (id,post_id,user_id,created_at) VALUES (?,?,?,?)", uid("rct_"), postId, user.id, nowIso());
  revalidatePath(`/community/${postId}`);
  revalidatePath("/community");
}

export async function reportContent(fd: FormData) {
  const user = await me();
  const targetType = String(fd.get("target_type") || "post");
  const targetId = String(fd.get("target_id") || "");
  const reason = String(fd.get("reason") || "أخرى");
  await run("INSERT INTO reports (id,target_type,target_id,reporter_id,reason,status,created_at) VALUES (?,?,?,?,?, 'open', ?)", uid("rpt_"), targetType, targetId, user.id, reason, nowIso());
  await audit(user.id, "report_created", { targetType, targetId, reason });
  revalidatePath(`/community/${targetId}`);
  redirect(`/community/${targetType === "post" ? targetId : ""}?reported=1`);
}

export async function setUserRole(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin"]);
  const userId = String(fd.get("user_id") || "");
  const role = String(fd.get("role") || "user");
  const allowed = ["user", "moderator", "editor", "reviewer", "admin"];
  if (allowed.includes(role)) {
    await run("UPDATE users SET role = ? WHERE id = ?", role, userId);
    await audit(admin.id, "role_changed", { userId, role });
  }
  revalidatePath("/admin");
}

export async function createAwareness(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin", "editor"]);
  const title = String(fd.get("title") || "").trim();
  const category = String(fd.get("category") || "وعي");
  const summary = String(fd.get("summary") || "").trim();
  const fact = String(fd.get("fact") || "").trim();
  const question = String(fd.get("question") || "").trim();
  const action = String(fd.get("action") || "").trim();
  const sourceName = String(fd.get("source_name") || "").trim();
  const sourceRef = String(fd.get("source_ref") || "").trim();
  const sourceUrl = String(fd.get("source_url") || "").trim();
  if (!title || !fact || !sourceName) {
    redirect("/admin?tab=content&error=" + encodeURIComponent("العنوان والنص والمصدر مطلوبة — لا محتوى بلا مصدر."));
  }
  const slug = "aw-" + Math.random().toString(36).slice(2, 8);
  await run(
    "INSERT INTO awareness (id,slug,title,category,summary,fact,question,action,source_name,source_ref,source_url,published_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
    uid("awr_"), slug, title, category, summary, fact, question, action, sourceName, sourceRef || null, sourceUrl || null, nowIso()
  );
  await audit(admin.id, "awareness_created", { title });
  revalidatePath("/admin");
  revalidatePath("/awareness");
  redirect("/admin?tab=content&saved=1");
}

export async function deleteAwareness(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin", "editor"]);
  await run("DELETE FROM awareness WHERE id = ?", String(fd.get("id") || ""));
  await audit(admin.id, "awareness_deleted");
  revalidatePath("/admin");
  revalidatePath("/awareness");
}

export async function moderatePost(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin", "moderator"]);
  const postId = String(fd.get("post_id") || "");
  const status = String(fd.get("status") || "hidden");
  await run("UPDATE posts SET status = ? WHERE id = ?", status, postId);
  await audit(admin.id, "post_moderated", { postId, status });
  revalidatePath("/admin");
  revalidatePath("/community");
}

export async function resolveReport(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin", "moderator"]);
  const reportId = String(fd.get("report_id") || "");
  const status = String(fd.get("status") || "resolved");
  await run("UPDATE reports SET status = ? WHERE id = ?", status, reportId);
  await audit(admin.id, "report_resolved", { reportId, status });
  revalidatePath("/admin");
}

export async function setAiSettings(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin"]);
  const provider = String(fd.get("provider") || "openai");
  const model = String(fd.get("model") || "").trim();
  await setSetting("ai_provider", provider);
  await setSetting("ai_model", model);
  await audit(admin.id, "ai_settings_updated", { provider, model });
  revalidatePath("/admin");
  redirect("/admin?tab=ai&saved=1");
}

export async function adminResetPassword(fd: FormData) {
  await guardDemo();
  const admin = await requireRole(["admin"]);
  const userId = String(fd.get("user_id") || "");
  const token = uid("rst_");
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
  await run("INSERT INTO password_resets (token,user_id,created_at,expires_at,used) VALUES (?,?,?,?,0)", token, userId, nowIso(), expires);
  await audit(admin.id, "admin_password_reset", { userId });
  redirect(`/admin?tab=users&reset=${token}`);
}

export async function saveAiKey(fd: FormData) {
  const admin = await requireRole(["admin"]);
  const value = String(fd.get("api_key") || "").trim();
  if (value.length < 20) {
    redirect("/admin?tab=key&error=" + encodeURIComponent("المفتاح قصير جدًا — الصق المفتاح كاملًا."));
  }
  await setSecret("ai_api_key", value);
  await audit(admin.id, "ai_key_saved", { length: value.length });
  revalidatePath("/admin");
  redirect("/admin?tab=key&saved=1");
}

export async function clearAiKey() {
  const admin = await requireRole(["admin"]);
  await clearSecret("ai_api_key");
  await audit(admin.id, "ai_key_cleared");
  revalidatePath("/admin");
  redirect("/admin?tab=key&saved=1");
}
