import puppeteer from "puppeteer-core";
const BASE = process.env.BASE;
const email = `live.${Date.now()}@basira.local`;
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox","--disable-dev-shm-usage"] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 900 });
const log = (...a) => console.log(...a);
try {
  await p.goto(BASE + "/signup", { waitUntil: "networkidle2" });
  await p.type('input[name="name"]', "مستخدم تجربة");
  await p.type('input[name="email"]', email);
  await p.type('input[name="password"]', "TestPass2026!");
  await p.type('input[name="confirm"]', "TestPass2026!");
  await Promise.all([p.waitForNavigation({ waitUntil: "networkidle2" }).catch(()=>{}), p.click('button[type="submit"]')]);
  log("signup ->", p.url());

  await p.goto(BASE + "/assistant", { waitUntil: "networkidle2" });
  await new Promise(r=>setTimeout(r,800));
  const consentBtn = await p.evaluate(() => {
    const btn = Array.from(document.querySelectorAll("button")).find(x => (x.textContent||"").includes("أوافق وأفعّل"));
    if (btn) { btn.closest("form")?.requestSubmit(); return true; } return false;
  });
  log("consent clicked:", consentBtn);
  await new Promise(r=>setTimeout(r,1500));
  await p.goto(BASE + "/assistant", { waitUntil: "networkidle2" });
  await new Promise(r=>setTimeout(r,800));

  const before = await p.evaluate(() => document.body.innerText.length);
  await p.type('textarea', "ما الفرق بين الصبر والاستسلام؟ اختصر في سطرين.");
  await p.evaluate(() => {
    const el = document.querySelector('textarea');
    el?.closest("form")?.requestSubmit();
  });
  let reply = "";
  for (let i=0;i<40;i++){
    await new Promise(r=>setTimeout(r,1500));
    reply = await p.evaluate(() => document.body.innerText);
    if (reply.length > before + 60) break;
  }
  log("after-send length:", reply.length, "before:", before);
  const notice = await p.evaluate(() => {
    const t = document.body.innerText;
    const m = t.match(/(تعذّر[^\n]*|لم يُضبط[^\n]*|المفتاح[^\n]*|مزود[^\n]*|rate[^\n]*)/);
    return m ? m[0] : "";
  });
  log("notice:", notice.slice(0,160));
  log("TAIL:", reply.slice(-700).replace(/\n{2,}/g,"\n"));
  await p.screenshot({ path: "/downloads/basira-live-assistant.png" });
} catch (e) {
  console.log("ERROR:", e.message);
} finally {
  await b.close();
}
