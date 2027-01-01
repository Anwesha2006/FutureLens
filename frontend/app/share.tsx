import { useEffect, useRef, useState } from "react";
import { Download, Share2, Link2 } from "lucide-react";
import { useDark } from "./theme";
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
  const dark = useDark();
  const canvas = useRef<HTMLCanvasElement>(null);
  const [image, ready] = useState<{ dark: boolean; file: File }>();
  const file = image?.dark === dark ? image.file : undefined;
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
    cover.src = "/print.svg";
    let keep = true;
    async function paint() {
      const hindi = lang === "hi";
      const sans = hindi ? "'Noto Sans Devanagari Variable'" : "'Manrope Variable'";
      const display = hindi ? sans : "'DM Sans Variable'";
      await Promise.all([
        cover.decode(),
        document.fonts.load("600 40px " + sans, title),
        document.fonts.load("900 100px " + display, title),
      ]);
      if (!keep) return;
      const labels = copy(lang);
      const ink = dark ? "#fffaf0" : "#141311",
        quiet = dark ? "#ede9e3" : "#45423f";
      ctx.fillStyle = dark ? "#181619" : "#fffaf0";
      ctx.fillRect(0, 0, 1080, 1920);
      ctx.drawImage(cover, 0, 0, 1080, 70);
      ctx.drawImage(cover, 0, 1850, 1080, 70);
      function write(text: string, y: number, font: string, color = ink) {
        ctx.textAlign = "center";
        ctx.fillStyle = color;
        ctx.font = font;
        ctx.fillText(text, 540, y, 970);
      }
      write("FutureLens", 225, "900 76px 'DM Sans Variable'");
      ctx.save();
      ctx.translate(540, 760);
      ctx.rotate(-0.09);
      ctx.fillStyle = "#6437f9";
      ctx.fillRect(-620, -360, 1240, 720);
      ctx.translate(-540, 0);
      write("2027", 28, "1000 390px 'DM Sans Variable'", "#bafa4c");
      write(title, 205, "900 " + (hindi ? "80" : "94") + "px " + display, "#fffaf0");
      ctx.restore();
      ctx.fillStyle = "#ff81c4";
      ctx.translate(180, 381);
      for (let i = 0; i < 6; i++) {
        ctx.fillRect(-19, -109, 38, 218);
        ctx.rotate(Math.PI / 6);
      }
      ctx.resetTransform();
      [0, 1, 5].forEach((i, j) => {
        const y = 1330 + j * 110;
        ctx.font = "500 48px " + sans;
        ctx.textAlign = "left";
        ctx.fillStyle = ink;
        ctx.fillText(labels.dim[i], 92, y, 730);
        ctx.textAlign = "right";
        ctx.fillStyle = dark ? "#c5adff" : "#6437f9";
        ctx.font = "900 62px 'DM Sans Variable'";
        ctx.fillText(String(indices[dimensions[i]]), 986, y);
      });
      ctx.textAlign = "center";
      write(
        labels.t(
          "Illustrative indices out of 100",
          "100 में से काल्पनिक अंक",
          "100 mein se imaginary scores",
        ),
        1680,
        "500 37px " + sans,
        quiet,
      );
      write(labels.disclosure, 1770, "500 32px " + sans, quiet);
      target.toBlob((blob) => {
        if (keep && blob)
          ready({ dark, file: new File([blob], "FutureLens-2027.png", { type: "image/png" }) });
        else if (keep) show(failed);
      }, "image/png");
    }
    paint().catch(() => {
      if (keep) show(failed);
    });
    return () => {
      keep = false;
    };
  }, [lang, title, indices, failed, dark]);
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
