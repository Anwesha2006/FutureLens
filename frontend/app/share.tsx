import { useEffect, useRef, useState } from "react";
import { Download, Share2, Link2 } from "lucide-react";
import { copy } from "../lib/copy";
import { Answers, Indices, Lang, dimensions } from "../lib/engine";
import { yearTitle } from "../lib/story";

export default function Keepsake({
  lang,
  profile,
  financial,
  indices,
}: {
  lang: Lang;
  financial: boolean;
  profile: Answers["aspiration"];
  indices: Indices;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [file, ready] = useState<File>();
  const [notice, show] = useState("");
  const [manual, url] = useState("");
  const c = copy(lang),
    { t } = c;
  const title = financial
    ? t("Room to choose", "चुनने की आज़ादी", "Chunne ki azaadi")
    : yearTitle(lang, profile);
  const landing = () => location.origin + "/";
  const failed = t(
    "Couldn’t create the image. Copy the link instead.",
    "चित्र नहीं बना। लिंक कॉपी करें।",
    "Image nahi bani. Link copy karein.",
  );
  useEffect(() => {
    const target = canvas.current!,
      ctx = target.getContext("2d")!;
    const cover = new Image();
    cover.src = "/portal.webp";
    let keep = true;
    async function paint() {
      const hindi = lang === "hi";
      const sans = hindi ? "'Noto Sans Devanagari Variable'" : "'Manrope Variable'";
      const serif = hindi ? sans : "'Instrument Serif'";
      await Promise.all([
        cover.decode(),
        document.fonts.load("600 40px " + sans, title),
        document.fonts.load("100px " + serif, title),
      ]);
      if (!keep) return;
      const labels = copy(lang);
      ctx.fillStyle = "#090d20";
      ctx.fillRect(0, 0, 1080, 1920);
      ctx.drawImage(
        cover,
        cover.width * 0.72 - cover.height * 0.5,
        0,
        cover.height,
        cover.height,
        0,
        320,
        1080,
        1080,
      );
      const shade = ctx.createLinearGradient(0, 320, 0, 1400);
      shade.addColorStop(0, "#090d20");
      shade.addColorStop(0.18, "transparent");
      shade.addColorStop(0.78, "transparent");
      shade.addColorStop(1, "#090d20");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 320, 1080, 1080);
      ctx.textAlign = "center";
      function write(text: string, y: number, font: string, color = "#fff6e4") {
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, 540, y, 970);
      }
      write("FutureLens   /   2027", 134, "600 46px 'Manrope Variable'", "#eed2ac");
      write(title, 313, (hindi ? "84" : "112") + "px " + serif);
      [0, 1, 5].forEach((i, j) => {
        const y = 1410 + j * 105;
        ctx.font = "500 48px " + sans;
        ctx.textAlign = "left";
        ctx.fillStyle = "#e7e3ff";
        ctx.fillText(labels.dim[i], 92, y, 730);
        ctx.textAlign = "right";
        ctx.fillStyle = "#ffdeab";
        ctx.fillText(String(indices[dimensions[i]]), 986, y);
      });
      ctx.textAlign = "center";
      write(
        labels.t(
          "Illustrative indices out of 100",
          "100 में से काल्पनिक अंक",
          "100 mein se imaginary scores",
        ),
        1740,
        "500 37px " + sans,
        "#c7c1da",
      );
      write(labels.disclosure, 1825, "500 32px " + sans, "#c7c1da");
      target.toBlob((blob) => {
        if (keep && blob) ready(new File([blob], "FutureLens-2027.png", { type: "image/png" }));
        else if (keep) show(failed);
      }, "image/png");
    }
    paint().catch(() => {
      if (keep) show(failed);
    });
    return () => {
      keep = false;
    };
  }, [lang, title, indices, failed]);
  function download() {
    if (!file) return;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }
  async function copyLink() {
    try {
      await navigator.clipboard.writeText(landing());
      show(t("Link copied", "लिंक कॉपी हुआ", "Link copy ho gaya"));
    } catch {
      url(landing());
    }
  }
  async function share() {
    if (!file) return;
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "FutureLens",
          text: c.explore + " · " + landing(),
        });
        return;
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
    }
    download();
    await copyLink();
  }
  return (
    <section id="keepsake">
      <canvas
        ref={canvas}
        width={1080}
        height={1920}
        aria-label={
          title + " · " + [0, 1, 5].map((i) => c.dim[i] + " " + indices[dimensions[i]]).join(", ")
        }
      />
      <div>
        <div className="eyebrow">
          04 <i />
          FutureLens
        </div>
        <h2>{t("Keep a piece of 2027", "2027 की एक याद", "2027 ki ek yaad")}</h2>
        <p>
          {t(
            "Share a theme and three original indices. Your letter and answers stay private. The link opens the home page.",
            "एक विषय और तीन मूल अंक साझा करें। ख़त और जवाब निजी हैं। लिंक होम पेज खोलता है।",
            "Ek theme aur teen original scores share karein. Khat aur jawaab private hain. Link home page kholta hai.",
          )}
        </p>
        <button className="primary" disabled={!file} onClick={share}>
          <Share2 />
          {c.share}
        </button>
        <div className="actions">
          <button disabled={!file} onClick={download}>
            <Download size={16} />
            {c.download}
          </button>
          <button onClick={copyLink}>
            <Link2 size={16} />
            {t("Copy link", "लिंक कॉपी करें", "Link copy karein")}
          </button>
        </div>
        <span role="status">{notice}</span>
        {manual && (
          <input aria-label="URL" readOnly value={manual} onFocus={(e) => e.target.select()} />
        )}
      </div>
    </section>
  );
}
