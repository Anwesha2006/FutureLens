import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.SITE_URL ||
      (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "http://localhost:3000"),
  ),
  title: "FutureLens — A letter from your future self",
  description:
    "Explore a possible 2027 in twelve questions. Read your future letter, try different paths and share a keepsake.",
  openGraph: {
    title: "FutureLens • Explore your 2027",
    description: "What would your future self write to you?",
    images: ["/portal.webp"],
  },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
