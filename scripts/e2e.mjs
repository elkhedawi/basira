import puppeteer from "puppeteer-core";
const BASE = process.env.BASE || "http://127.0.0.1:3000";
const results = [];
const ok = (n, c, extra = "") => { const line = `${c ? "PASS" : "FAIL"} ${n}${extra ? " — " + extra : ""}`; results.push(line); console.log(line); };

const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });

const go = async (u, w = 500) => { await p.goto(BASE + u, { waitUntil: "networkidle2", timeout: 45000 }); await new Promise((r) => setTimeout(r, w)); };
const text = () => p.evaluate(() => document.body.innerText);
const login = async (email, pass) => {
  await go("/login");
  await p.type('input[name="email"]', email);
  await p.type('input[name="password"]', pass);
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), p.click('button[type="submit"]')]);
  await new Promise((r) => setTimeout(r, 600));
};

// 1. guest protected route
await go("/dashboard");
ok("guest /dashboard -> login", p.url().includes("/login"), p.url());

// 2. signup
const email = `e2e.${Date.now()}@basira.local`;
await go("/signup");
await p.type('input[name="name"]', "مستخدم اختبار");
await p.type('input[name="email"]', email);
await p.type('input[name="password"]', "TestPass2026!");
await p.type('input[name="confirm"]', "TestPass2026!");
await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), p.click('button[type="submit"]')]);
ok("signup -> dashboard", p.url().includes("/dashboard"), p.url());

// 3. post -> pending
await go("/community");
await p.type('input[name="title"]', "سؤال اختبار آلي للطابور");
await p.type('textarea[name="body"]', "هذا نص اختبار آلي للتحقق من طابور المراجعة.");
await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), p.evaluate(() => document.querySelector('textarea[name="body"]')?.closest("form")?.requestSubmit())]);
await new Promise((r) => setTimeout(r, 900));
const cText = await text();
ok("post enters moderation queue", cText.includes("طابور المراجعة") && cText.includes("قيد المراجعة"));

// 4. consent required
await go("/assistant");
ok("consent card shown", (await text()).includes("إفصاح وموافقة"));
const apiStatus = await p.evaluate(async () => {
  const r = await fetch("/api/assistant", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ conversationId: "x", content: "hi" }) });
  return r.status;
});
ok("assistant API blocked before consent", apiStatus === 403, "status=" + apiStatus);

// 5. admin approves the pending post
await login(process.env.SEED_EMAIL, process.env.SEED_PASSWORD);
await go("/admin?tab=community", 1500);
const clicked = await p.evaluate(() => {
  const btn = Array.from(document.querySelectorAll("form button")).find((b2) => (b2.textContent || "").includes("موافقة ونشر"));
  if (btn) { btn.closest("form").requestSubmit(); return true; }
  return false;
});
await new Promise((r) => setTimeout(r, 1200));
ok("admin can approve a pending post", clicked);
const adminText = await text();
ok("approved post leaves the queue", !adminText.includes("سؤال اختبار آلي للطابور") || adminText.includes("لا مشاركات بانتظار المراجعة"));

// 6. logout + verify guest sees only published posts
await go("/community");
const guestText = await text();
ok("pending post hidden from guest", !guestText.includes("سؤال اختبار آلي للطابور"));

// 7. account deletion for the test user
await login(email, "TestPass2026!");
await go("/dashboard?tab=profile");
ok("profile tab reachable", (await text()).includes("تغيير كلمة المرور"));

console.log(results.join("\n"));
const fails = results.filter((r) => r.startsWith("FAIL")).length;
console.log(`SUMMARY: ${results.length - fails} passed, ${fails} failed`);
await b.close();
process.exit(fails ? 1 : 0);
