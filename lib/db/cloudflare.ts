import { setExecutor } from "../db";
import { createD1, type D1 } from "./d1-driver";

/**
 * يربط D1 بطبقة البيانات. يُستدعى مرة واحدة من نقطة دخول العامل:
 *   import { bindCloudflareD1 } from "@/lib/db/cloudflare";
 *   export default { fetch(req, env, ctx) { bindCloudflareD1(env); ... } }
 * أو من OpenNext/vinext hook الذي يوفّر env.
 */
export function bindCloudflareD1(env: { DB?: D1 }) {
  if (env?.DB) setExecutor(createD1(env.DB));
}

/** بديل عام: تمرير binding مباشرة من أي نقطة دخول. */
export function bindD1Binding(db: D1) {
  setExecutor(createD1(db));
}
