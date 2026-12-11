import { setting } from "./db";
import { getSecret } from "./secrets";

export type AiConfig = { configured: boolean; base: string; model: string; provider: string };

/** المفتاح: من متغير البيئة أولًا، وإلا من المخزن المشفَّر في قاعدة البيانات (يُضاف من لوحة الإدارة). */
export async function aiKey(): Promise<string> {
  const envKey = (process.env.AI_API_KEY || "").trim();
  if (envKey) return envKey;
  try {
    return getSecret("ai_api_key") || "";
  } catch {
    return "";
  }
}

export async function aiKeySource(): Promise<"env" | "database" | "none"> {
  if ((process.env.AI_API_KEY || "").trim()) return "env";
  try {
    return getSecret("ai_api_key") ? "database" : "none";
  } catch {
    return "none";
  }
}

export async function aiConfig(): Promise<AiConfig> {
  const provider = process.env.AI_PROVIDER || (await setting("ai_provider")) || "openai";
  const base = process.env.AI_BASE_URL || "https://api.openai.com/v1";
  const model = process.env.AI_MODEL || (await setting("ai_model")) || "gpt-4o-mini";
  return { configured: Boolean(aiKey()), base, model, provider };
}

const GUARDRAILS = `
أنت مساعد داخل منصة «بَصيرة». التزم حرفيًا بما يلي:
- لا تختلق مصادر أو مراجع. إن لم تكن واثقًا قل ذلك صراحة.
- لا تُصدر فتوى مستقلة؛ اذكر المذاهب والآراء مع نسبتها، وأشر إلى سؤال أهل العلم في المسائل الشخصية.
- لا تُقدّم تشخيصًا طبيًا أو نفسيًا، وأشر إلى مختص عند وجود أعراض أو خطر.
- ميّز بوضوح بين: حقيقة موثوقة، رأي، واستنتاج.
- قدّم خطوات عملية قابلة للتنفيذ، قصيرة ومرتبة.
- أجب بلغة المستخدم (عربي أو إنجليزي)، وبأسلوب هادئ بلا مبالغة.
- إن طُلب منك إرسال بيانات المستخدم لجهة خارجية، نبّه أن ذلك يحتاج موافقة صريحة.
`;

const MODE_PROMPTS: Record<string, string> = {
  general: "نمطك: مساعد عام متوازن يشرح ويسأل ويقترح خطوات.",
  religious: "نمطك: مساعد ديني. التزم بالنص الشرعي ومرجعه، وفرّق بين النص وشرح العلماء، ولا تفتِ في مسألة شخصية.",
  science: "نمطك: مساعد علمي. اعتمد على منهج تجريبي، واذكر حدود الأدلة ودرجة اليقين.",
  psych: "نمطك: مساعد نفسي توعوي. لا تشخّص، واذكر أن المعلومات توعوية، وأشر لمختص عند علامات الخطر.",
  critical: "نمطك: مساعد تفكير نقدي. حلّل الحجج، اكشف المغالطات والتحيزات، وبيّن ما هو حقيقة وما هو استنتاج.",
  life: "نمطك: مساعد حياة عملية. حوّل الكلام إلى خطة صغيرة قابلة للتنفيذ اليوم.",
};

export async function chatComplete(
  mode: string,
  history: { role: "user" | "assistant"; content: string }[],
  cfg: AiConfig
) {
  const key = await aiKey();
  const headers: Record<string, string> = { "Content-Type": "application/json", Authorization: `Bearer ${key}` };
  // Gemini (Google) also accepts its key in x-goog-api-key; newer "AQ." keys need it.
  if (cfg.base.includes("generativelanguage.googleapis.com")) headers["x-goog-api-key"] = key;
  const res = await fetch(`${cfg.base}/chat/completions`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.4,
      messages: [
        { role: "system", content: GUARDRAILS + "\n" + (MODE_PROMPTS[mode] ?? MODE_PROMPTS.general) },
        ...history,
      ],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`AI provider error ${res.status}: ${text.slice(0, 300)}`);
  }
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return json.choices?.[0]?.message?.content?.trim() ?? "";
}
