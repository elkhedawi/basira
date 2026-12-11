import Link from "next/link";
import { Wordmark } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { currentUser } from "@/lib/auth";
import { logoutAction } from "@/app/actions/auth";

const LINKS = [
  { href: "/#sections", label: "الأقسام" },
  { href: "/assistant", label: "المساعد الذكي" },
  { href: "/analyzer", label: "محلل المواقف" },
  { href: "/community", label: "المجتمع" },
  { href: "/awareness", label: "دقيقة وعي" },
  { href: "/sources", label: "المصادر" },
];

export async function SiteHeader() {
  const user = await currentUser();

  return (
    <header className="sticky top-0 z-40 border-b backdrop-blur" style={{ borderColor: "var(--border)", background: "color-mix(in srgb, var(--bg) 88%, transparent)" }}>
      <div className="wrap flex h-16 items-center justify-between gap-3">
        <Link href="/" aria-label="بصيرة — الصفحة الرئيسية">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="القائمة الرئيسية">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="nav-link">
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/dashboard" className="btn btn-ghost btn-sm hidden sm:inline-flex">
                لوحتي
              </Link>
              {user.role === "admin" ? (
                <Link href="/admin" className="btn btn-ghost btn-sm hidden sm:inline-flex">
                  الإدارة
                </Link>
              ) : null}
              <form action={logoutAction}>
                <button type="submit" className="btn btn-primary btn-sm">
                  خروج
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                دخول
              </Link>
              <Link href="/signup" className="btn btn-primary btn-sm">
                ابدأ رحلتك
              </Link>
            </>
          )}

          <details className="relative lg:hidden">
            <summary className="btn btn-ghost btn-sm cursor-pointer list-none" aria-label="القائمة">
              ☰
            </summary>
            <div className="card absolute end-0 mt-2 w-56 p-2 shadow-soft">
              {LINKS.map((l) => (
                <Link key={l.href} href={l.href} className="nav-link block">
                  {l.label}
                </Link>
              ))}
              <Link href="/dashboard" className="nav-link block">
                لوحتي
              </Link>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
