import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { DemoBanner } from "@/components/demo-banner";

export const metadata: Metadata = {
  title: {
    default: "بَصيرة | BASIRA — افهم نفسك، افهم العالم، واعرف طريقك",
    template: "%s | بَصيرة",
  },
  description:
    "بَصيرة منظومة ذكية للوعي والتفكير والحياة العملية: مساعد ذكي، محلل مواقف، ميزان قرارات، تفكير نقدي، دقيقة وعي، ومجتمع آمن.",
  manifest: "/manifest.webmanifest",
  applicationName: "بَصيرة",
  authors: [{ name: "بَصيرة" }],
  openGraph: {
    title: "بَصيرة | BASIRA",
    description: "افهم نفسك، افهم العالم، واعرف طريقك.",
    locale: "ar_EG",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f4" },
    { media: "(prefers-color-scheme: dark)", color: "#081420" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `try{var t=localStorage.getItem('basira-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <a href="#main" className="skip-link">تجاوز إلى المحتوى</a>
        <DemoBanner />
        <SiteHeader />
        <main id="main">{children}</main>
        <SiteFooter />
        <ServiceWorkerRegister />
      </body>
    </html>
  );
}
