import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/caveat";
import "./style.css";
import "./vision.css";
import "./collection.css";
import "./home.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000"),
  ),
  title: "FutureLens — Your 2027 story",
  description:
    "Explore an imagined 2027 in ten questions. Discover your story, wishes and camera roll, then make a vision board.",
  openGraph: {
    title: "FutureLens • Explore your 2027",
    description: "What might your 2027 look like?",
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi-Latn" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const mode=localStorage.getItem('futurelens-theme');if(mode==='light'||mode==='dark')document.documentElement.dataset.theme=mode}catch{}`,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
