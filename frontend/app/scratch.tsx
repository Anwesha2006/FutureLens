import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Lang } from "../lib/engine";
import { L } from "../lib/copy";

const width = 720,
  height = 240;
type Point = { x: number; y: number };
type Stroke = { id: number; start: Point; last: Point; moved: boolean };
function point(e: PointerEvent<HTMLCanvasElement>) {
  const bounds = e.currentTarget.getBoundingClientRect();
  return {
    x: ((e.clientX - bounds.left) * width) / bounds.width,
    y: ((e.clientY - bounds.top) * height) / bounds.height,
  };
}

function coating(ctx: CanvasRenderingContext2D) {
  const fill = ctx.createLinearGradient(0, 0, width, height);
  ["#f8c24e", "#ffe0a0", "#ecab35", "#ffdf80", "#efb74a"].forEach((color, i) =>
    fill.addColorStop(i / 4, color),
  );
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#88340c45";
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 14; col++) {
      const x = col * 55 + (row % 2 ? 6 : 32),
        y = 20 + row * 40;
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.quadraticCurveTo(x, y, x, y - 12);
      ctx.quadraticCurveTo(x, y, x + 9, y);
      ctx.quadraticCurveTo(x, y, x, y + 12);
      ctx.quadraticCurveTo(x, y, x - 9, y);
      ctx.fill();
    }
  ctx.strokeStyle = "#753d27";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.setLineDash([]);
  ctx.fillStyle = "#492316";
  ctx.font = "italic 76px Georgia";
  ctx.textAlign = "center";
  ctx.fillText("2027", 360, 145);
}

export default function Scratch({
  lang,
  twist,
  revealed,
  reveal,
  animate,
}: {
  lang: Lang;
  twist: string;
  revealed: boolean;
  reveal: () => void;
  animate: boolean;
}) {
  const t = L(lang);
  const ref = useRef<HTMLCanvasElement>(null);
  const stroke = useRef<Stroke | null>(null);
  const [progress, setProgress] = useState({ strokes: 0, cleared: 0 });
  const [finishing, finish] = useState(false);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d", { willReadFrequently: true });
    if (ctx) coating(ctx);
  }, []);
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const s = stroke.current;
    if (!s || s.id !== e.pointerId || finishing) return;
    const p = point(e);
    if (!s.moved && Math.hypot(p.x - s.start.x, p.y - s.start.y) < 24) return;
    const ctx = e.currentTarget.getContext("2d")!;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineWidth = 66;
    ctx.beginPath();
    ctx.moveTo(s.last.x, s.last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
    s.last = p;
    s.moved = true;
  }
  function end(e: PointerEvent<HTMLCanvasElement>) {
    const s = stroke.current;
    if (!s || s.id !== e.pointerId) return;
    move(e);
    stroke.current = null;
    if (!s.moved) return;
    // Count actual erased alpha once per stroke. Repeated passes over the
    // same patch do not inflate coverage, regardless of device pixel ratio.
    const pixels = e.currentTarget.getContext("2d")!.getImageData(0, 0, width, height).data;
    let erased = 0;
    for (let i = 3; i < pixels.length; i += 4) erased += 255 - pixels[i];
    const cleared = erased / (width * height * 255),
      strokes = progress.strokes + 1;
    setProgress({ strokes, cleared });
    if (strokes >= 3 && cleared >= 0.65) {
      if (animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) finish(true);
      else reveal();
    }
  }
  return (
    <>
      <div className="scratch" aria-live="polite">
        {revealed ? (
          <p>{twist}</p>
        ) : (
          <>
            <span aria-hidden="true">✧　✦　✧</span>
            <canvas
              ref={ref}
              width={width}
              height={height}
              aria-hidden="true"
              className={finishing ? "clearing" : ""}
              onAnimationEnd={finishing ? reveal : undefined}
              onPointerDown={(e) => {
                if (stroke.current || finishing || e.button !== 0) return;
                const start = point(e);
                e.currentTarget.setPointerCapture(e.pointerId);
                stroke.current = { id: e.pointerId, start, last: start, moved: false };
              }}
              onPointerMove={move}
              onPointerUp={end}
              onLostPointerCapture={(e) => {
                if (stroke.current?.id === e.pointerId) stroke.current = null;
              }}
            />
          </>
        )}
      </div>
      {!revealed && (
        <>
          <small className="scratch-hint" role="status">
            {t(
              "Rub across at least 65% in three or more strokes.",
              "तीन या अधिक बार रगड़कर कम से कम 65% हटाएँ।",
              "Teen ya zyada strokes mein kam se kam 65% hataayein.",
            )}
            <br />
            {Math.floor(progress.cleared * 100)}% · {progress.strokes}{" "}
            {t("strokes", "बार", "strokes")}
          </small>
          <button onClick={reveal}>{t("Reveal spoiler", "झलक दिखाएँ", "Spoiler dikhaayein")}</button>
        </>
      )}
    </>
  );
}
