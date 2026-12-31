import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/noto-sans-devanagari";
import "@fontsource/instrument-serif/latin-400.css";
import "@fontsource/instrument-serif/latin-400-italic.css";
import "./style.css";
import "./vision.css";
import "./collection.css";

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
