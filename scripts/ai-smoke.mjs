// اختبار اتصال بمزود الذكاء الاصطناعي — لا يطبع المفتاح أبدًا
const key = process.env.AI_API_KEY || "";
const base = (process.env.AI_BASE_URL || "https://generativelanguage.googleapis.com/v1beta/openai").replace(/\/$/, "");
const wanted = process.env.AI_MODEL || "";

if (!key) { console.log("NO_KEY"); process.exit(2); }
console.log("key-present: yes, length=" + key.length);

const auth = { Authorization: `Bearer ${key}`, "Content-Type": "application/json" };

const listRes = await fetch(`${base}/models`, { headers: auth });
console.log("models-status:", listRes.status);
let model = wanted;
if (listRes.ok) {
  const data = await listRes.json();
  const ids = (data.data || []).map((m) => m.id).filter((id) => /gemini|gpt|flash/i.test(id));
  console.log("models-sample:", ids.slice(0, 8).join(", "));
  if (!model) model = ids.find((id) => /2\.5-flash$|2\.0-flash$|1\.5-flash$/.test(id)) || ids[0];
} else {
  console.log("models-body:", (await listRes.text()).slice(0, 200));
}

const chatRes = await fetch(`${base}/chat/completions`, {
  method: "POST",
  headers: auth,
  body: JSON.stringify({
    model,
    messages: [
      { role: "system", content: "أجب بجملة واحدة قصيرة." },
      { role: "user", content: "اذكر فائدة واحدة لتدوين الملاحظات يوميًا." },
    ],
    temperature: 0.3,
  }),
});
console.log("chat-status:", chatRes.status, "model:", model);
const body = await chatRes.text();
if (chatRes.ok) {
  const json = JSON.parse(body);
  const reply = json.choices?.[0]?.message?.content ?? "";
  console.log("reply-length:", reply.length);
  console.log("reply-sample:", reply.slice(0, 80).replace(/\n/g, " "));
} else {
  console.log("chat-body:", body.slice(0, 300));
}
