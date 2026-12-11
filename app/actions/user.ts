"use server";

import { guardDemo } from "@/lib/demo";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { all, one, run, uid, nowIso } from "@/lib/db";
import { currentUser } from "@/lib/auth";

const today = () => new Date().toISOString().slice(0, 10);

async function me() {
  await guardDemo();
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

export async function addGoal(fd: FormData) {
  const user = await me();
  const title = String(fd.get("title") || "").trim();
  const target = String(fd.get("target_date") || "").trim() || null;
  if (title.length >= 2) await run("INSERT INTO goals (id,user_id,title,target_date,done,created_at) VALUES (?,?,?,?,0,?)", uid("gol_"), user.id, title, target, nowIso());
  revalidatePath("/dashboard");
}

export async function toggleGoal(fd: FormData) {
  const user = await me();
  const id = String(fd.get("id") || "");
  const row = await one<{ done: number }>("SELECT done FROM goals WHERE id = ? AND user_id = ?", id, user.id);
  if (row) await run("UPDATE goals SET done = ? WHERE id = ?", row.done ? 0 : 1, id);
  revalidatePath("/dashboard");
}

export async function deleteGoal(fd: FormData) {
  const user = await me();
  await run("DELETE FROM goals WHERE id = ? AND user_id = ?", String(fd.get("id") || ""), user.id);
  revalidatePath("/dashboard");
}

export async function addHabit(fd: FormData) {
  const user = await me();
  const title = String(fd.get("title") || "").trim();
  if (title.length >= 2) await run("INSERT INTO habits (id,user_id,title,created_at) VALUES (?,?,?,?)", uid("hab_"), user.id, title, nowIso());
  revalidatePath("/dashboard");
}

export async function checkHabit(fd: FormData) {
  const user = await me();
  const habitId = String(fd.get("habit_id") || "");
  const exists = await one<{ id: string }>("SELECT id FROM habit_logs WHERE habit_id = ? AND user_id = ? AND day = ?", habitId, user.id, today());
  if (exists) await run("DELETE FROM habit_logs WHERE id = ?", exists.id);
  else await run("INSERT INTO habit_logs (id,habit_id,user_id,day,created_at) VALUES (?,?,?,?,?)", uid("hlg_"), habitId, user.id, today(), nowIso());
  revalidatePath("/dashboard");
}

export async function toggleSave(fd: FormData) {
  const user = await me();
  const itemType = String(fd.get("item_type") || "");
  const itemId = String(fd.get("item_id") || "");
  const title = String(fd.get("title") || "");
  const href = String(fd.get("href") || "");
  const existing = await one<{ id: string }>("SELECT id FROM saved_items WHERE user_id = ? AND item_type = ? AND item_id = ?", user.id, itemType, itemId);
  if (existing) await run("DELETE FROM saved_items WHERE id = ?", existing.id);
  else await run("INSERT INTO saved_items (id,user_id,item_type,item_id,title,href,created_at) VALUES (?,?,?,?,?,?,?)", uid("sav_"), user.id, itemType, itemId, title, href, nowIso());
  revalidatePath(href || "/dashboard");
}

export async function enrollChallenge(fd: FormData) {
  const user = await me();
  const challengeId = String(fd.get("challenge_id") || "");
  const slug = String(fd.get("slug") || "");
  const existing = await one<{ id: string }>("SELECT id FROM enrollments WHERE user_id = ? AND challenge_id = ?", user.id, challengeId);
  if (!existing) await run("INSERT INTO enrollments (id,user_id,challenge_id,started_at,done_days) VALUES (?,?,?,?,'[]')", uid("enr_"), user.id, challengeId, nowIso());
  revalidatePath(`/lab/${slug}`);
  redirect(`/lab/${slug}`);
}

export async function toggleChallengeDay(fd: FormData) {
  const user = await me();
  const enrollmentId = String(fd.get("enrollment_id") || "");
  const day = Number(fd.get("day") || 0);
  const slug = String(fd.get("slug") || "");
  const row = await one<{ done_days: string }>("SELECT done_days FROM enrollments WHERE id = ? AND user_id = ?", enrollmentId, user.id);
  if (row) {
    const days: number[] = JSON.parse(row.done_days || "[]");
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => a - b);
    await run("UPDATE enrollments SET done_days = ? WHERE id = ?", JSON.stringify(next), enrollmentId);
  }
  revalidatePath(`/lab/${slug}`);
}

export async function saveAssessment(fd: FormData) {
  const user = await me();
  const enrollmentId = String(fd.get("enrollment_id") || "");
  const slug = String(fd.get("slug") || "");
  const phase = String(fd.get("phase") || "pre");
  const score = Number(fd.get("score") || 0);
  if (phase === "pre") await run("UPDATE enrollments SET pre_score = ? WHERE id = ? AND user_id = ?", score, enrollmentId, user.id);
  else await run("UPDATE enrollments SET post_score = ? WHERE id = ? AND user_id = ?", score, enrollmentId, user.id);
  revalidatePath(`/lab/${slug}`);
}

export async function logMood(fd: FormData) {
  const user = await me();
  const mood = String(fd.get("mood") || "");
  const note = String(fd.get("note") || "").trim();
  if (mood) await run("INSERT INTO mood_logs (id,user_id,day,mood,note,created_at) VALUES (?,?,?,?,?,?)", uid("mod_"), user.id, today(), mood, note || null, nowIso());
  revalidatePath("/self-awareness");
}

export async function logScreenTime(fd: FormData) {
  const user = await me();
  const minutes = Number(fd.get("minutes") || 0);
  const note = String(fd.get("note") || "").trim();
  if (minutes > 0 && minutes < 1440) await run("INSERT INTO screen_time_logs (id,user_id,day,minutes,note,created_at) VALUES (?,?,?,?,?,?)", uid("stl_"), user.id, today(), minutes, note || null, nowIso());
  revalidatePath("/media-lab");
}

export async function saveQuizAttempt(fd: FormData) {
  const user = await me();
  const slug = String(fd.get("slug") || "");
  const lesson = await one<{ id: string; quiz: string }>("SELECT id, quiz FROM lessons WHERE slug = ?", slug);
  if (!lesson) redirect("/critical-thinking");
  const quiz = JSON.parse(lesson!.quiz) as { answer: number }[];
  let score = 0;
  quiz.forEach((q, i) => {
    if (Number(fd.get(`q${i}`)) === q.answer) score += 1;
  });
  await run("INSERT INTO quiz_attempts (id,user_id,lesson_id,score,total,created_at) VALUES (?,?,?,?,?,?)", uid("qat_"), user.id, lesson!.id, score, quiz.length, nowIso());
  redirect(`/critical-thinking/${slug}?score=${score}&total=${quiz.length}`);
}
