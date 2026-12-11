"use client";

import { useEffect, useState } from "react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("basira-theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  }

  return (
    <button type="button" onClick={toggle} className="btn btn-ghost btn-sm" aria-label="تبديل الوضع الليلي">
      <span aria-hidden="true">{dark ? "☀" : "☾"}</span>
      <span className="hidden sm:inline">{dark ? "نهاري" : "ليلي"}</span>
    </button>
  );
}
