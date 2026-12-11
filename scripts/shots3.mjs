import puppeteer from "puppeteer-core";
import fs from "node:fs";
const BASE = "http://127.0.0.1:3000";
const OUT = "/downloads/basira-shots";
const EMAIL = process.env.SEED_EMAIL, PASSWORD = process.env.SEED_PASSWORD;
const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars"] });
const page = await browser.newPage();
const log = [];
async function shot(name, mobile) {
  await page.setViewport(mobile ? { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: 1440, height: 1000 });
  await new Promise((r) => setTimeout(r, 350));
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });
  const d = await page.evaluate(() => document.documentElement.scrollHeight);
  log.push(name + " h=" + d);
}
async function go(p, w = 450) { await page.goto(BASE + p, { waitUntil: "networkidle2", timeout: 45000 }); await new Promise((r) => setTimeout(r, w)); }
async function login() {
  await go("/login");
  await page.type('input[name="email"]', EMAIL); await page.type('input[name="password"]', PASSWORD);
  await Promise.all([page.waitForNavigation({ waitUntil: "networkidle2" }).catch(() => {}), page.click('button[type="submit"]')]);
  await new Promise((r) => setTimeout(r, 600));
}
await go("/signup"); await shot("05-signup-closed", false);
await login();
await go("/dashboard"); await shot("07-dashboard", false);
await go("/analyzer"); await shot("09-analyzer", false);
const M = [
  ["/", "m01-home"], ["/login", "m02-login"], ["/dashboard", "m03-dashboard"],
  ["/assistant", "m04-assistant"], ["/analyzer", "m05-analyzer"], ["/decisions", "m06-decisions"],
  ["/community", "m07-community"], ["/lab", "m08-lab"], ["/critical-thinking", "m09-critical-thinking"],
  ["/islam", "m10-islam"], ["/awareness", "m11-awareness"], ["/sources", "m12-sources"],
  ["/media-lab", "m13-media-lab"], ["/self-awareness", "m14-self-awareness"], ["/admin", "m15-admin"],
];
for (const [p, n] of M) { await go(p); await shot(n, true); }
fs.writeFileSync(`${OUT}/mobile-log.txt`, log.join("\n"));
console.log(log.join("\n"));
await browser.close();
