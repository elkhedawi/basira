import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "بَصيرة | BASIRA",
    short_name: "بَصيرة",
    description: "افهم نفسك، افهم العالم، واعرف طريقك.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f4",
    theme_color: "#0a1b2e",
    dir: "rtl",
    lang: "ar",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
    ],
  };
}
