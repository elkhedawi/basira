import { NextResponse } from "next/server";
import { run, uid, nowIso, audit } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { DEMO_READ_ONLY } from "@/lib/demo";

export const dynamic = "force-dynamic";

export async function GET() {
  const steps: string[] = [];
  try {
    steps.push("demo=" + String(DEMO_READ_ONLY));
    steps.push("session_secret=" + (process.env.BASIRA_SESSION_SECRET ? "set" : "missing"));
    const h = await hashPassword("TestPass2026!");
    steps.push("hash_ok len=" + h.length);
    const id = uid("usr_");
    await run(
      "INSERT INTO users (id, email, name, password_hash, role, email_verified, created_at) VALUES (?,?,?,?,?,?,?)",
      id, `dbg.${Date.now()}@basira.local`, "dbg", h, "user", 0, nowIso()
    );
    steps.push("insert_ok");
    await audit(id, "dbg", { ok: true });
    steps.push("audit_ok");
    return NextResponse.json({ ok: true, steps });
  } catch (e: any) {
    return NextResponse.json(
      { ok: false, steps, name: e?.name, message: e?.message, stack: String(e?.stack || e).slice(0, 1200) },
      { status: 500 }
    );
  }
}
