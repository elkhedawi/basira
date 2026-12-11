import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { one, run, nowIso } from "./db";

export const ROLES = ["user", "moderator", "editor", "reviewer", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<string, string> = {
  user: "مستخدم",
  moderator: "مشرف مجتمع",
  editor: "محرر محتوى",
  reviewer: "مراجع ديني",
  admin: "مدير النظام",
};

export type User = {
  id: string;
  email: string;
  name: string;
  role: string;
  avatar: string | null;
  interests: string | null;
  email_verified: number;
  ai_consent_at: string | null;
  created_at: string;
  last_login_at: string | null;
};

const COOKIE = "basira_session";
const MAX_AGE_DAYS = 30;

export async function createSession(userId: string, userAgent?: string | null) {
  const token = crypto.randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + MAX_AGE_DAYS * 24 * 60 * 60 * 1000);
  await run(
    "INSERT INTO sessions (id, user_id, created_at, expires_at, user_agent) VALUES (?,?,?,?,?)",
    token, userId, nowIso(), expires.toISOString(), userAgent ?? null
  );
  const jar = await cookies();
  jar.set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE id = ?", token);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const row = await one<User>(
    "SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ? AND s.expires_at > ?",
    token, nowIso()
  );
  return row ?? null;
}

export async function requireUser(next = "/dashboard"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireRole(roles: string[], next = "/admin"): Promise<User> {
  const user = await requireUser(next);
  if (!roles.includes(user.role)) redirect("/dashboard?denied=1");
  return user;
}

export function can(user: User | null, roles: string[]) {
  return !!user && roles.includes(user.role);
}
