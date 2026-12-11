import puppeteer from "puppeteer-core";
const BASE="http://127.0.0.1:3000", OUT="/downloads/basira-shots";
const b=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--disable-dev-shm-usage","--hide-scrollbars"]});
const p=await b.newPage();
await p.setViewport({width:1440,height:1000});
async function dark(){ await p.evaluate(()=>document.documentElement.classList.add("dark")); await new Promise(r=>setTimeout(r,400)); }
async function go(u){ await p.goto(BASE+u,{waitUntil:"networkidle2",timeout:45000}); await new Promise(r=>setTimeout(r,500)); }
await go("/login");
await p.type('input[name="email"]',process.env.SEED_EMAIL); await p.type('input[name="password"]',process.env.SEED_PASSWORD);
await Promise.all([p.waitForNavigation({waitUntil:"networkidle2"}).catch(()=>{}),p.click('button[type="submit"]')]);
await go("/dashboard"); await dark(); await p.screenshot({path:`${OUT}/dark-dashboard.png`,fullPage:true});
await go("/assistant"); await dark(); await p.screenshot({path:`${OUT}/dark-assistant.png`,fullPage:true});
await go("/"); await dark(); await p.screenshot({path:`${OUT}/dark-home.png`,fullPage:true});
console.log("dark shots done");
await b.close();
