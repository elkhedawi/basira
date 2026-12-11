import puppeteer from "puppeteer-core";
const BASE="http://127.0.0.1:3000", OUT="/downloads/basira-shots";
const b=await puppeteer.launch({executablePath:"/usr/bin/google-chrome",headless:"new",args:["--no-sandbox","--disable-dev-shm-usage","--hide-scrollbars"]});
const p=await b.newPage();
await p.setViewport({width:1440,height:1100});
const log=[];
async function go(u,w=600){ await p.goto(BASE+u,{waitUntil:"networkidle2",timeout:45000}); await new Promise(r=>setTimeout(r,w)); }
await go("/login");
await p.type('input[name="email"]',process.env.SEED_EMAIL); await p.type('input[name="password"]',process.env.SEED_PASSWORD);
await Promise.all([p.waitForNavigation({waitUntil:"networkidle2"}).catch(()=>{}),p.click('button[type="submit"]')]);
await go("/assistant");
await p.select('select[name="mode"]',"critical").catch(()=>{});
await Promise.all([p.waitForNavigation({waitUntil:"networkidle2"}).catch(()=>{}), p.evaluate(()=>document.querySelector('select[name="mode"]')?.closest("form")?.requestSubmit())]);
await new Promise(r=>setTimeout(r,900));
log.push("conv: "+p.url());
await p.waitForSelector("textarea",{visible:true,timeout:15000});
await p.type("textarea","اشرح لي الفرق بين الحقيقة والرأي والاستنتاج بمثال واحد قصير، وجملة عن مغالطة شائعة.");
await p.evaluate(()=>document.querySelector("textarea")?.closest("form")?.requestSubmit());
const started=Date.now();
let ok=false;
while(Date.now()-started<90000){
  await new Promise(r=>setTimeout(r,2000));
  const n=await p.evaluate(()=>document.querySelectorAll(".whitespace-pre-wrap").length);
  if(n>=2){ ok=true; break; }
}
log.push("assistant-reply: "+(ok?"yes":"timeout"));
await new Promise(r=>setTimeout(r,1200));
await p.screenshot({path:`${OUT}/ai-live-chat.png`,fullPage:true});
await go("/admin?tab=ai");
await p.screenshot({path:`${OUT}/ai-admin-connected.png`,fullPage:true});
console.log(log.join("\n"));
await b.close();
