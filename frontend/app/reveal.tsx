import { useRef, useState, useEffect, type PointerEvent } from "react";
import Image from "next/image";
import { ArrowRight, PencilLine } from "lucide-react";
import { copy } from "../lib/copy";
import type { Lang } from "../lib/engine";
import type { imagine } from "../lib/reveal";

function Scratch({ lang, reveal }: { lang: Lang; reveal: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const prev = useRef<[number, number] | null>(null);
  const covered = useRef(new Set<number>());
  useEffect(() => {
    const { t } = copy(lang);
    const ctx = ref.current!.getContext("2d")!;
    const fill = ctx.createLinearGradient(0, 0, 720, 230);
    ["#83689f", "#ede1ff", "#c2a6e8", "#ffe2ba", "#a799df"].forEach((c, i) =>
      fill.addColorStop(i / 4, c),
    );
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 720, 230);
    ctx.fillStyle = "#241542";
    ctx.textAlign = "center";
    ctx.font = "bold 31px sans-serif";
    ctx.fillText(t("✦  Scratch here  ✦", "✦  यहाँ रगड़ें  ✦", "✦  Yahaan scratch karein  ✦"), 360, 126);
    covered.current.clear();
  }, [lang]);
  function erase(e: PointerEvent<HTMLCanvasElement>) {
    const canvas = e.currentTarget;
    if (!canvas.hasPointerCapture(e.pointerId)) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * 720) / rect.width,
      y = ((e.clientY - rect.top) * 230) / rect.height;
    const [px, py] = prev.current ?? [x, y];
    const ctx = canvas.getContext("2d")!;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineWidth = 68;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.restore();
    prev.current = [x, y];
    const steps = Math.ceil(Math.hypot(x - px, y - py) / 20);
    for (let i = 0; i <= steps; i++) {
      const u = px + ((x - px) * i) / (steps || 1),
        v = py + ((y - py) * i) / (steps || 1);
      if (u >= 0 && u < 720 && v >= 0 && v < 230)
        covered.current.add(Math.floor(u / 45) + 16 * Math.floor(v / 45));
    }
    if (covered.current.size >= 11) reveal();
  }
  return (
    <canvas
      ref={ref}
      width={720}
      height={230}
      aria-hidden="true"
      onPointerDown={(e) => {
        prev.current = null;
        e.currentTarget.setPointerCapture(e.pointerId);
        erase(e);
      }}
      onPointerMove={erase}
      onLostPointerCapture={() => {
        prev.current = null;
      }}
    />
  );
}

type Props = {
  lang: Lang;
  details: ReturnType<typeof imagine>;
  name: string;
  revealed: boolean;
  reveal: () => void;
  edit: () => void;
  animate: boolean;
  skip: () => void;
  skipLabel: string;
};
export default function Reveal({
  lang,
  details,
  name,
  revealed,
  reveal,
  edit,
  animate,
  skip,
  skipLabel,
}: Props) {
  const { t, signed } = copy(lang);
  const { story, wishes, frames, note, twist, label } = details;
  const [finished, finish] = useState(false);
  return (
    <>
      <section id="story">
        <div className="eyebrow">
          {t("One imagined year", "एक काल्पनिक साल", "Ek imaginary saal")} <i /> 2027
        </div>
        <h1>{t("Your 2027 Story", "आपकी 2027 की कहानी", "Aapki 2027 Story")}</h1>
        <div className={animate ? "prose unveil" : "prose"} onAnimationEnd={() => finish(true)}>
          {story.map((line, i) => (
            <p key={i}>
              {i === 0 && (
                <em>
                  <bdi>{name}</bdi> —{" "}
                </em>
              )}
              {line}
            </p>
          ))}
        </div>
        <div className="actions">
          <a href="#wishes">
            {t("See my wishes", "ख़्वाहिशें देखें", "Wishes dekhein")} <ArrowRight size={17} />
          </a>
          {animate && !finished && <button onClick={skip}>{skipLabel}</button>}
          <button onClick={edit}>
            <PencilLine size={16} />
            {t("Edit answers", "जवाब बदलें", "Jawaab badlein")}
          </button>
        </div>
      </section>
      <section id="wishes">
        <h2>{t("Your 2027 Wishes", "आपकी 2027 की ख़्वाहिशें", "Aapki 2027 Wishes")}</h2>
        <div className="wish-list">
          {wishes.map(([kind, title, detail]) => (
            <div key={kind}>
              <small>{kind}</small>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="roll">
        <h2>{t("Your 2027 Camera Roll", "आपका 2027 कैमरा रोल", "Aapka 2027 Camera Roll")}</h2>
        <p>
          {t(
            "Four imagined moments inspired by your choices.",
            "आपके चुनाव से प्रेरित चार काल्पनिक पल।",
            "Aapki choices se inspire hue chaar imaginary moments.",
          )}
        </p>
        <div className="frames">
          {frames.map(({ src, caption }, i) => (
            <figure key={src}>
              <Image src={src} alt="" width={408} height={408} unoptimized />
              <figcaption>
                <span>0{i + 1}</span>
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section id="letter">
        <h2>
          {t("A note from your future self", "भविष्य से एक छोटा ख़त", "Future se ek chhota khat")}
        </h2>
        <div className="letter">
          <p>
            <bdi>{name}</bdi>, {note}
          </p>
          <em>— {signed}</em>
        </div>
      </section>
      <section id="spoiler">
        <div className="eyebrow">{t("Fictional spoiler", "काल्पनिक झलक", "Fictional spoiler")}</div>
        <h2>{label("spoiler")}</h2>
        <div className="scratch" aria-live="polite">
          <p aria-hidden={!revealed}>{twist}</p>
          {!revealed && <Scratch lang={lang} reveal={reveal} />}
        </div>
        {!revealed && (
          <button onClick={reveal}>
            {t("Reveal without scratching", "बिना रगड़े देखें", "Bina scratch kiye dekhein")}
          </button>
        )}
      </section>
    </>
  );
}
