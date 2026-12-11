/**
 * سائق D1 لـCloudflare Workers — نفس عمليات lib/db.ts لكن غير متزامن.
 * بعد التحويل: كل نداء لـ all/one/run يصبح await.
 */
export type D1 = {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      all<T = any>(): Promise<{ results?: T[] }>;
      first<T = any>(): Promise<T | null>;
      run(): Promise<{ success: boolean; meta?: unknown }>;
    };
    all<T = any>(): Promise<{ results?: T[] }>;
    first<T = any>(): Promise<T | null>;
    run(): Promise<{ success: boolean; meta?: unknown }>;
  };
  exec(sql: string): Promise<unknown>;
};

function coerce(params: unknown[]): unknown[] {
  return params.map((p) => {
    if (typeof p === "boolean") return p ? 1 : 0;
    if (p === undefined) return null;
    return p;
  });
}

export function createD1(db: D1) {
  return {
    async all<T = any>(sql: string, params: unknown[]): Promise<T[]> {
      const stmt = params.length ? db.prepare(sql).bind(...coerce(params)) : db.prepare(sql);
      const res = await stmt.all<T>();
      return res.results ?? [];
    },
    async one<T = any>(sql: string, params: unknown[]): Promise<T | null> {
      const stmt = params.length ? db.prepare(sql).bind(...coerce(params)) : db.prepare(sql);
      return (await stmt.first<T>()) ?? null;
    },
    async run(sql: string, params: unknown[]) {
      const stmt = params.length ? db.prepare(sql).bind(...coerce(params)) : db.prepare(sql);
      return stmt.run();
    },
    async exec(sql: string) {
      return db.exec(sql);
    },
  };
}
