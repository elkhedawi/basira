import { headers } from "next/headers";
import { redirect } from "next/navigation";

/**
 * نسخة العرض: قراءة فقط.
 * تُفعَّل افتراضيًا، وتُعطَّل بـ BASIRA_DEMO=off عند ربط الضوابط
 * (الإشراف، الخصوصية، حذف البيانات، الإفصاح عن مزود AI).
 */
export const DEMO_READ_ONLY = process.env.BASIRA_DEMO !== "off";

export const DEMO_MESSAGE =
  "نسخة العرض للقراءة فقط: التسجيل والنشر والتحليل والحفظ وإرسال الرسائل إلى مزود AI مغلقة حتى تجهز الضوابط.";

export async function guardDemo() {
  if (!DEMO_READ_ONLY) return;
  let path = "/";
  try {
    const ref = (await headers()).get("referer") || "/";
    const u = new URL(ref);
    path = u.pathname + u.search;
  } catch {
    path = "/";
  }
  redirect(`${path}${path.includes("?") ? "&" : "?"}demo=1`);
}
