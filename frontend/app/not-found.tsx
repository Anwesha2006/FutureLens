import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ThemeSwitch } from "./theme";

export default function NotFound() {
  return (
    <div className="shell">
      <header>
        <Link href="/" className="brand">
          FutureLens
        </Link>
        <ThemeSwitch lang="en" />
      </header>
      <main>
        <section className="loading">
          <div className="step-art" aria-hidden="true">
            <span>404</span>
            <i />
            <b />
          </div>
          <h1>That page is missing.</h1>
          <Link href="/" className="primary">
            Back to FutureLens <ArrowRight />
          </Link>
        </section>
      </main>
      <div className="print-band" aria-hidden="true" />
    </div>
  );
}
