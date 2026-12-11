import puppeteer from "puppeteer-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://127.0.0.1:3000";
const OUT = "/downloads/basira-static";
const ROUTES = ["/", "/islam", "/sources", "/awareness", "/awareness/attention-is-finite", "/awareness/confirmation-bias",
  "/critical-thinking", "/critical-thinking/common-fallacies", "/critical-thinking/cognitive-biases",
  "/lab", "/lab/mindful-phone-7", "/media-lab", "/self-awareness", "/analyzer", "/decisions", "/community",
  "/assistant", "/login", "/signup", "/privacy", "/about"];

fs.rmSync(OUT, { recursive: true, force: true });
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const p = await b.newPage();

await p.setViewport({ width: 1440, height: 1000 });

let css = "";
await p.goto(BASE + "/", { waitUntil: "networkidle2" });
css = await p.evaluate(async () => {
  const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]')).map((l) => l.href);
  let out = "";
  for (const href of links) { try { out += await (await fetch(href)).text() + "\n"; } catch {} }
  return out;
});
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "styles.css"), css);

for (const r of ROUTES) {
  await p.goto(BASE + r, { waitUntil: "networkidle2", timeout: 45000 });
  await new Promise((res) => setTimeout(res, 400));
  let html = await p.evaluate(() => document.documentElement.outerHTML);
  if (html.includes("__next_error__") || html.length < 4000) { await p.reload({waitUntil:"networkidle2"}); await new Promise((res)=>setTimeout(res,800)); html = await p.evaluate(() => document.documentElement.outerHTML); }
  html = html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<link[^>]*rel="stylesheet"[^>]*>/gi, '<link rel="stylesheet" href="/styles.css">')
    .replace(/<link[^>]*rel="preload"[^>]*>/gi, "");
  const dir = r === "/" ? OUT : path.join(OUT, r.slice(1));
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), html);
  console.log("saved", r);
}
await b.close();
