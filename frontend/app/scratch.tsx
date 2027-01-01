import { useEffect, useRef, useState, type PointerEvent } from "react";
import type { Lang } from "../lib/engine";
import { L } from "../lib/copy";

const width = 720,
  height = 240,
  revealPercent = 45;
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
  ["#9d9ca4", "#f3f1f1", "#b1aeb8", "#fffefb", "#b8b5c0"].forEach((color, i) =>
    fill.addColorStop(i / 4, color),
  );
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#14131125";
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 14; col++) {
      const x = col * 55 + (row % 2 ? 6 : 32),
        y = 20 + row * 40;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  ctx.strokeStyle = "#141311";
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.strokeRect(12, 12, width - 24, height - 24);
  ctx.setLineDash([]);
  ctx.fillStyle = "#141311";
  ctx.font = "1000 110px 'DM Sans Variable',sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("???", 360, 156);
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
  const [progress, setProgress] = useState(0);
  const checkFrame = useRef<number | null>(null);
  const [finishing, finish] = useState(false);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d", { willReadFrequently: true });
    if (ctx) coating(ctx);
    return () => {
      if (checkFrame.current !== null) cancelAnimationFrame(checkFrame.current);
    };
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
    ctx.lineWidth = 80;
    ctx.beginPath();
    ctx.moveTo(s.last.x, s.last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    ctx.restore();
    s.last = p;
    s.moved = true;
    // Measure the erased area once per frame, even when a finger stays down.
    if (checkFrame.current === null) {
      checkFrame.current = requestAnimationFrame(() => measure(ctx));
    }
  }
  function measure(ctx: CanvasRenderingContext2D) {
    checkFrame.current = null;
    if (ref.current !== ctx.canvas) return;
    const pixels = ctx.getImageData(0, 0, width, height).data;
    let erased = 0;
    for (let i = 3; i < pixels.length; i += 4) erased += 255 - pixels[i];
    const percent = Math.floor((erased * 100) / (width * height * 255));
    setProgress(percent);
    if (percent >= revealPercent) {
      stroke.current = null;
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
            <span aria-hidden="true">2027</span>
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
              onPointerUp={move}
              onLostPointerCapture={(e) => {
                if (stroke.current?.id === e.pointerId) stroke.current = null;
              }}
            />
          </>
        )}
      </div>
      {!revealed && (
        <>
          <small className="scratch-hint">
            {t(
              `Scratch off ${revealPercent}% to reveal your spoiler.`,
              `झलक देखने के लिए ${revealPercent}% परत हटाएँ।`,
              `Spoiler dekhne ke liye ${revealPercent}% scratch karein.`,
            )}
            <br />
            {progress}%
          </small>
          <button onClick={reveal}>{t("Reveal spoiler", "झलक दिखाएँ", "Spoiler dikhaayein")}</button>
        </>
      )}
    </>
  );
}
