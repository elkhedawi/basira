import puppeteer from "puppeteer-core";
import fs from "node:fs";

const BASE = "http://127.0.0.1:3000";
const OUT = "/downloads/basira-shots";
const EMAIL = process.env.SEED_EMAIL;
const PASSWORD = process.env.SEED_PASSWORD;
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome",
  headless: "new",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--force-color-profile=srgb"],
});
const page = await browser.newPage();
const log = [];
page.on("pageerror", (e) => log.push("JS_ERROR " + e.message));

async function shot(name, opts = {}) {
  const { full = true, dark = false, mobile = false, viewportOnly = false } = opts;
  await page.setViewport(mobile ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1440, height: 1000 });
  await page.evaluate((d) => document.documentElement.classList.toggle("dark", d), dark);
  await new Promise((r) => setTimeout(r, 400));
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full && !viewportOnly });
  const d = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight }));
  log.push(`${name} ${d.w}x${d.h}`);
}

async function go(path, wait = 500) {
  await page.goto(BASE + path, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((r) => setTimeout(r, wait));
}

async function login() {
  await go("/login");
  await page.type('input[name="email"]', EMAIL, { delay: 2 });
  await page.type('input[name="password"]', PASSWORD, { delay: 2 });
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), page.click('button[type="submit"]')]);
  await new Promise((r) => setTimeout(r, 700));
  log.push("after login: " + page.url());
}

async function firstLink(selector) {
  const href = await page.evaluate((sel) => {
    const a = document.querySelector(sel);
    return a ? a.getAttribute("href") : null;
  }, selector);
  return href;
}

await go("/");
await shot("01-home-desktop-light");
await shot("02-home-desktop-dark", { dark: true });
await shot("03-home-mobile", { mobile: true });
await go("/");
await shot("04-home-hero", { full: false });

await go("/signup");
await shot("05-signup-closed");
await go("/login");
await shot("06-login");

await login();
await go("/dashboard");
await shot("07-dashboard");

await go("/assistant");
await shot("08-assistant");

await go("/analyzer");
await shot("09-analyzer");
const anaHref = await firstLink('a[href^="/analyzer/"]');
if (anaHref) { await go(anaHref); await shot("10-analyzer-report"); }

await go("/decisions");
await shot("11-decisions");
const decHref = await firstLink('a[href^="/decisions/"]');
if (decHref) { await go(decHref); await shot("12-decision-report"); }

await go("/community");
await shot("13-community");
const postHref = await firstLink('article h2 a');
if (postHref) { await go(postHref); await shot("14-community-post"); }

await go("/lab");
await shot("15-lab");
const labHref = await firstLink('article a[href^="/lab/"]');
if (labHref) { await go(labHref); await shot("16-lab-challenge"); }

await go("/critical-thinking");
await shot("17-critical-thinking");
await go("/critical-thinking/common-fallacies");
await shot("18-lesson");

await go("/islam");
await shot("19-islam");
await go("/sources");
await shot("20-sources");
await go("/media-lab");
await shot("21-media-lab");
await go("/self-awareness");
await shot("22-self-awareness");
await go("/awareness");
await shot("23-awareness-archive");
await go("/awareness/attention-is-finite");
await shot("24-awareness-card");
await go("/search?q=%D8%A7%D9%84%D8%AA%D8%B3%D9%88%D9%8A%D9%81");
await shot("25-search");

await go("/admin");
await shot("26-admin-overview");
await go("/admin?tab=users");
await shot("27-admin-users");
await go("/admin?tab=content");
await shot("28-admin-content");
await go("/admin?tab=ai");
await shot("29-admin-ai");

await go("/about");
await shot("30-about");
await go("/privacy");
await shot("31-privacy");

fs.writeFileSync(`${OUT}/run-log.txt`, log.join("\n"));
console.log(log.join("\n"));
await browser.close();
