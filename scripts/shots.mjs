import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://127.0.0.1:3000";
const OUT = process.env.OUT_DIR || "/downloads/basira-shots";
const EMAIL = process.env.SEED_EMAIL;
const PASSWORD = process.env.SEED_PASSWORD;
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-color-profile=srgb"],
  defaultViewport: { width: 1440, height: 1000, deviceScaleFactor: 1 },
});

const log = [];
const page = await browser.newPage();
page.on("pageerror", (e) => log.push("JS_ERROR: " + e.message));
page.on("console", (m) => { if (m.type() === "error") log.push("CONSOLE: " + m.text().slice(0, 200)); });

async function shot(name, opts = {}) {
  const { full = true, dark = false, mobile = false } = opts;
  if (mobile) await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  else await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
  await page.evaluate((d) => {
    document.documentElement.classList.toggle("dark", d);
  }, dark);
  await new Promise((r) => setTimeout(r, 450));
  const path = `${OUT}/${name}.png`;
  await page.screenshot({ path, fullPage: full });
  const dims = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  log.push(`${name}: ${dims.w}x${dims.h}`);
  return path;
}

async function go(path, wait = 700) {
  await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((r) => setTimeout(r, wait));
}

async function fill(selector, value) {
  await page.waitForSelector(selector, { visible: true, timeout: 15000 });
  await page.click(selector, { clickCount: 3 });
  await page.type(selector, value, { delay: 2 });
}

async function submit(selector = 'button[type="submit"]') {
  await Promise.all([
    page.waitForNavigation({ waitUntil: "networkidle2", timeout: 45000 }).catch(() => {}),
    page.click(selector),
  ]);
  await new Promise((r) => setTimeout(r, 800));
}

// ---------- public pages ----------
await go("/");
await shot("01-home-desktop-light");
await shot("02-home-desktop-dark", { dark: true });

await go("/login");
await shot("03-login");

await go("/signup");
await shot("04-signup");

// signup flow (real account creation)
await fill('input[name="name"]', "سيف التجربة");
await fill('input[name="email"]', "trial.user@basira.local");
await fill('input[name="password"]', "TrialPass2026!");
await fill('input[name="confirm"]', "TrialPass2026!");
await submit();
await shot("05-after-signup-dashboard");

// login as seeded admin
await go("/login");
await fill('input[name="email"]', EMAIL);
await fill('input[name="password"]', PASSWORD);
await submit();
log.push("login-url: " + page.url());
await go("/dashboard");
await shot("06-dashboard");

await go("/assistant");
await shot("07-assistant-list");

// create a conversation through the UI (aside form contains the mode select)
await page.select('select[name="mode"]', "critical").catch(() => {});
await Promise.all([
  page.waitForNavigation({ waitUntil: "networkidle2", timeout: 45000 }).catch(() => {}),
  page.evaluate(() => {
    const f = document.querySelector('select[name="mode"]')?.closest("form");
    if (f) f.requestSubmit();
  }),
]);
await new Promise((r) => setTimeout(r, 900));
log.push("conversation-url: " + page.url());

// send a message in the chat (provider not configured -> honest notice)
await fill("textarea", "إزاي أفرّق بين حقيقة ومجرد رأي في خبر منتشر؟");
await page.evaluate(() => {
  const f = document.querySelector("textarea")?.closest("form");
  if (f) f.requestSubmit();
});
await new Promise((r) => setTimeout(r, 1800));
await shot("08-assistant-chat");

// analyzer: fill and submit
await go("/analyzer");
await fill('textarea[name="situation"]', "اتخرجت من قسم مساحة وخرائط، وعرض عليّ صاحبي شغل في شركة توصيل براتب أعلى من المتوقع في مجالي، لكن بعيد عن التخصص. أهلي شايفين إنه فرصة، وأنا خايف أضيع مساري.");
await fill('textarea[name="facts"]', "الراتب أعلى بنسبة ٣٠٪، مواصلات ساعة ونصف يوميًا، عقد سنة قابل للتجديد، ومفيش تدريب في المجال التقني.");
await fill('textarea[name="assumptions"]', "أفترض إن فرص GIS هتقل بعد سنة، وإن الشغل الجديد مش هيديني وقت أتعلم.");
await fill('input[name="constraints"]', "مصاريف الكلية، مساعدة الأهل، وقت للدراسة.");
await fill('textarea[name="sharia"]', "الأصل جواز الأجر مقابل عمل مباح، والصدق في العقد، وبر الوالدين في المشورة لا في الطاعة العمياء.");
await fill('textarea[name="logic"]', "المقارنة محتاجة أرقام: صافي الراتب بعد المواصلات، وعدد ساعات العمل، وفرص التعلم.");
await fill('textarea[name="psych"]', "الخوف من الفوات والخوف من ضياع المسار عاملان مؤثران، ولازم يتفصلوا عن الحقائق.");
await fill('textarea[name="social"]', "توقعات الأهل والأصدقاء مؤثرة، والأهم اتفاق واضح معهم على المدة والهدف.");
await fill('textarea[name="practical"]', "أستطيع التفاوض على مواعيد مرنة، أو قبول الشغل سنة مع خطة تعلم مسائية.");
await fill('textarea[name="plan"]', "١. أحسب صافي الدخل بعد المواصلات. ٢. أتكلم مع مدير في مجال GIS عن فرص السنة القادمة. ٣. أتفق مع الأهل على خطة سنة. ٤. أقرر قبل نهاية الشهر.");
await submit();
log.push("analysis-url: " + page.url());
await shot("09-analyzer-report");

// decisions
await go("/decisions");
await fill('input[name="title"]', "أقبل وظيفة التوصيل أم أنتظر فرصة في GIS؟");
await fill('input[name="constraints"]', "دخل شهري مطلوب، ساعتان مواصلات، خطة تعلم مسائية.");
await submit();
log.push("decision-url: " + page.url());
await shot("10-decisions-report");

// community
await go("/community");
await shot("11-community-list");
const postHref = await page.evaluate(() => {
  const a = Array.from(document.querySelectorAll('article h2 a')).map((el) => el.getAttribute("href"));
  return a[0] || null;
});
if (postHref) {
  await go(postHref);
  await fill('textarea[name="body"]', "جربت أحط وقت ثابت للمذاكرة بعد المغرب، والفرق كان واضح أول أسبوع. أنصح تبدأ بنص ساعة بس.");
  await page.evaluate(() => document.querySelector('textarea[name="body"]')?.closest("form")?.requestSubmit());
  await new Promise((r) => setTimeout(r, 1200));
  await shot("12-community-post");
  log.push("post-url: " + postHref);
}

// lab
await go("/lab");
await shot("13-lab-list");
const labHref = await page.evaluate(() => {
  const a = Array.from(document.querySelectorAll("article a")).map((el) => el.getAttribute("href")).filter((h) => h && h.startsWith("/lab/"));
  return a[0] || null;
});
if (labHref) {
  await go(labHref);
  const enroll = await page.$("form button");
  await page.evaluate(() => {
    const f = Array.from(document.querySelectorAll("form")).find((x) => x.textContent?.includes("ابدأ التحدي"));
    if (f) f.requestSubmit();
  });
  await new Promise((r) => setTimeout(r, 1200));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("form button")).filter((b) => b.textContent?.trim() === "سجّل");
    btns.slice(0, 3).forEach((b) => b.click());
  });
  await new Promise((r) => setTimeout(r, 1800));
  await shot("14-lab-challenge");
  log.push("lab-url: " + labHref);
}

// lessons
await go("/critical-thinking");
await shot("15-critical-thinking");
await go("/critical-thinking/common-fallacies");
await shot("16-lesson");

// content pages
await go("/islam");
await shot("17-islam");
await go("/sources");
await shot("18-sources");
await go("/media-lab");
await shot("19-media-lab");
await go("/self-awareness");
await shot("20-self-awareness");
await go("/awareness");
await shot("21-awareness-archive");
await go("/awareness/attention-is-finite");
await shot("22-awareness-card");
await go("/search?q=%D8%A7%D9%84%D8%AA%D8%B3%D9%88%D9%8A%D9%81");
await shot("23-search");

// admin
await go("/admin");
await shot("24-admin-overview");
await go("/admin?tab=users");
await shot("25-admin-users");
await go("/admin?tab=content");
await shot("26-admin-content");
await go("/admin?tab=community");
await shot("27-admin-community");

// static
await go("/about");
await shot("28-about");
await go("/privacy");
await shot("29-privacy");

// home mobile + dark
await go("/");
await shot("30-home-mobile", { mobile: true });
await page.setViewport({ width: 1440, height: 1000, deviceScaleFactor: 1 });
await go("/");
await shot("31-home-hero-dark", { dark: true, full: false });

// logged-out views
await go("/dashboard");
log.push("guest-dashboard-url: " + page.url());
await shot("32-login-redirect");

fs.writeFileSync(`${OUT}/run-log.txt`, log.join("\n"), "utf8");
console.log(log.join("\n"));
await browser.close();
