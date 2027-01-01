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
        <ThemeSwitch lang="mix" />
      </header>
      <main>
        <section className="loading">
          <div className="step-art" aria-hidden="true">
            <span>404</span>
            <i />
            <b />
          </div>
          <h1>Yeh page nahi mila.</h1>
          <Link href="/" className="primary">
            FutureLens par waapas <ArrowRight />
          </Link>
        </section>
      </main>
      <div className="print-band" aria-hidden="true" />
    </div>
  );
}
