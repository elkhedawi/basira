import Link from "next/link";
import type { ReactNode } from "react";

export function SectionHead({
  eyebrow,
  title,
  desc,
  action,
}: {
  eyebrow?: string;
  title: string;
  desc?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        {eyebrow ? <div className="eyebrow mb-2">{eyebrow}</div> : null}
        <h2 className="text-2xl font-bold sm:text-[28px]">{title}</h2>
        {desc ? <p className="muted mt-2 text-sm sm:text-[15px]">{desc}</p> : null}
      </div>
      {action ? (
        <Link href={action.href} className="btn btn-ghost btn-sm">
          {action.label} <span aria-hidden="true">←</span>
        </Link>
      ) : null}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="card p-6 text-sm muted" style={{ background: "var(--surface-2)" }}>
      {children}
    </div>
  );
}

export function Stat({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className="card p-4">
      <div className="stat-num text-2xl">{value}</div>
      <div className="mt-1 text-[13px] font-semibold">{label}</div>
      {hint ? <div className="muted mt-0.5 text-xs">{hint}</div> : null}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warn" | "ok"; children: ReactNode }) {
  const map = {
    info: { bg: "var(--accent-soft)", border: "var(--accent)" },
    warn: { bg: "var(--gold-soft)", border: "var(--gold)" },
    ok: { bg: "var(--surface-2)", border: "var(--border)" },
  } as const;
  const c = map[tone];
  return (
    <div className="rounded-xl p-4 text-[13px] leading-relaxed" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
      {children}
    </div>
  );
}
