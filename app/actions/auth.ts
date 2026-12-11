"use server";

import { guardDemo } from "@/lib/demo";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import crypto from "node:crypto";
import { one, run, uid, nowIso, audit } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { createSession, destroySession, currentUser } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";

type Row = { id: string; email: string; password_hash: string; role: string; name: string };

async function clientKey(prefix: string) {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  return `${prefix}:${ip}`;
}

const fail = (path: string, msg: string): never =>
  redirect(`${path}?error=${encodeURIComponent(msg)}`);

export async function signupAction(formData: FormData) {
  await guardDemo();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const next = String(formData.get("next") || "/dashboard");

  const rl = rateLimit(await clientKey("signup"), 6, 60_000);
  if (!rl.ok) fail("/signup", "محاولات كثيرة. انتظر دقيقة وحاول مرة أخرى.");

  if (name.length < 2) fail("/signup", "اكتب اسمًا صحيحًا (حرفان على الأقل).");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fail("/signup", "صيغة البريد غير صحيحة.");
  if (password.length < 8) fail("/signup", "كلمة المرور يجب أن تكون ٨ أحرف على الأقل.");
  if (password !== confirm) fail("/signup", "كلمتا المرور غير متطابقتين.");

  const existing = await one<{ id: string }>("SELECT id FROM users WHERE email = ?", email);
  if (existing) fail("/signup", "هذا البريد مسجّل بالفعل. جرّب تسجيل الدخول.");

  const id = uid("usr_");
  await run(
    "INSERT INTO users (id, email, name, password_hash, role, email_verified, created_at) VALUES (?,?,?,?,?,?,?)",
    id, email, name, await hashPassword(password), "user", 0, nowIso()
  );
  await audit(id, "signup", { email });
  await createSession(id);
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const next = String(formData.get("next") || "/dashboard");

  const rl = rateLimit(await clientKey("login"), 10, 60_000);
  if (!rl.ok) fail("/login", "محاولات كثيرة. انتظر دقيقة ثم حاول.");

  const user = await one<Row>("SELECT id, email, password_hash, role, name FROM users WHERE email = ?", email);
  if (!user || !(await verifyPassword(password, user.password_hash))) {
    fail("/login", "البريد أو كلمة المرور غير صحيحة.");
  }
  await run("UPDATE users SET last_login_at = ? WHERE id = ?", nowIso(), user!.id);
  await createSession(user!.id);
  await audit(user!.id, "login");
  redirect(next.startsWith("/") ? next : "/dashboard");
}

export async function logoutAction() {
  const user = await currentUser();
  if (user) await audit(user.id, "logout");
  await destroySession();
  redirect("/");
}

export async function requestResetAction(formData: FormData) {
  await guardDemo();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const user = await one<{ id: string }>("SELECT id FROM users WHERE email = ?", email);
  if (user) {
    const token = crypto.randomBytes(24).toString("base64url");
    const expires = new Date(Date.now() + 60 * 60 * 1000).toISOString();
    await run("INSERT INTO password_resets (token, user_id, created_at, expires_at, used) VALUES (?,?,?,?,0)", token, user.id, nowIso(), expires);
    await audit(user.id, "password_reset_requested");
  }
  redirect("/forgot-password?sent=1");
}

export async function resetPasswordAction(formData: FormData) {
  await guardDemo();
  const token = String(formData.get("token") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  if (password.length < 8) fail(`/reset/${token}`, "كلمة المرور يجب أن تكون ٨ أحرف على الأقل.");
  if (password !== confirm) fail(`/reset/${token}`, "كلمتا المرور غير متطابقتين.");
  const row = await one<{ user_id: string; expires_at: string; used: number }>(
    "SELECT user_id, expires_at, used FROM password_resets WHERE token = ?", token
  );
  if (!row || row.used || row.expires_at < nowIso()) fail("/forgot-password", "رابط الاستعادة غير صالح أو منتهي.");
  await run("UPDATE users SET password_hash = ? WHERE id = ?", await hashPassword(password), row!.user_id);
  await run("UPDATE password_resets SET used = 1 WHERE token = ?", token);
  await run("DELETE FROM sessions WHERE user_id = ?", row!.user_id);
  await audit(row!.user_id, "password_reset_done");
  redirect("/login?reset=1");
}

export async function updateProfileAction(formData: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  const name = String(formData.get("name") || "").trim();
  const interests = String(formData.get("interests") || "").trim();
  if (name.length >= 2) await run("UPDATE users SET name = ?, interests = ? WHERE id = ?", name, interests, user.id);
  await audit(user.id, "profile_updated");
  redirect("/dashboard?tab=profile&saved=1");
}

export async function changePasswordAction(formData: FormData) {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const row = await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = ?", user.id);
  if (!row || !(await verifyPassword(current, row.password_hash))) fail("/dashboard?tab=profile", "كلمة المرور الحالية غير صحيحة.");
  if (password.length < 8) fail("/dashboard?tab=profile", "كلمة المرور الجديدة قصيرة.");
  await run("UPDATE users SET password_hash = ? WHERE id = ?", await hashPassword(password), user.id);
  await audit(user.id, "password_changed");
  redirect("/dashboard?tab=profile&saved=1");
}

export async function deleteAccountAction() {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  if (user.role === "admin") redirect("/dashboard?tab=profile&error=" + encodeURIComponent("لا يمكن حذف حساب المدير من هنا."));
  await run("DELETE FROM users WHERE id = ?", user.id);
  await destroySession();
  redirect("/?deleted=1");
}

export async function revokeSessionsAction() {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  await run("DELETE FROM sessions WHERE user_id = ?", user.id);
  await destroySession();
  redirect("/login?revoked=1");
}
