import { type Board, type boardWords, photo } from "./vision";
import { type Lang } from "./engine";

export const sizes = { wallpaper: 1920, instagram: 1350 };
export type Format = keyof typeof sizes;
type Words = ReturnType<typeof boardWords>;

// Rectangles in normalized coordinates, shared with the accessible edit targets.
export function arrangement(layout: number, format: Format) {
  const mirror = layout % 2;
  const split = layout < 2 ? 0.59 : 0.48;
  const print = format === "wallpaper" ? 0.185 : 0.221;
  const boxes = [
    [0, 0, split, 0.355],
    [split, 0, 1 - split, 0.294],
    [0, 0.355, 0.49, 0.317],
    [0.49, 0.294, 0.51, 0.355],
    [0, 0.672, 1 - split, 0.328],
    [1 - split, 0.649, split, 0.351],
    [split - 0.19, 0.368 - print, 0.323, print, -5],
    [1 - split - 0.145, 0.62, 0.328, print, 5],
  ];
  return boxes.map(([left, top, width, height, angle = 0]) => ({
    x: mirror ? 1 - left - width : left,
    y: top,
    width,
    height,
    angle: mirror ? -angle : angle,
  }));
}

const papers = {
  linen: ["#fcf3e2", "#452e21", "#84452d"],
  noir: ["#191918", "#f6e8cd", "#8c572f"],
  bloom: ["#ffe6e6", "#73283d", "#a3334e"],
  wild: ["#f5f1d9", "#183429", "#27543d"],
};
const serif = "'Instrument Serif'";
const sans = "'Manrope Variable'";
const hindi = "'Noto Sans Devanagari Variable'";

export async function renderBoard(board: Board, words: Words, lang: Lang, format: Format) {
  const height = sizes[format];
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const [paper, ink, accent] = papers[board.mood];
  const hi = lang === "hi";
  const face = hi ? hindi : serif;
  const type = hi ? hindi : sans;
  const italic = hi ? "" : "italic ";
  const images = board.photos.map((item) => {
    const img = new Image();
    img.src = photo(item.mood, item.topic);
    return img;
  });
  await Promise.all([
    ...images.map((img) => img.decode()),
    document.fonts.load("160px " + serif, "2027"),
    document.fonts.load("italic 72px " + serif, "Vision"),
    document.fonts.load("700 30px " + type, words.phrase),
    document.fonts.load("48px " + face, words.affirmation),
  ]);

  function shadow() {
    ctx.shadowColor = "#160e0966";
    ctx.shadowOffsetY = 9;
    ctx.shadowBlur = 20;
  }
  function label(text: string, font: string, x: number, y: number, max: number, color: string) {
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, x, y, max);
  }
  function strip(text: string, y: number, size: number, inverse: boolean) {
    ctx.save();
    ctx.translate(540, height * y);
    ctx.rotate(inverse ? -0.026 : 0.019);
    const font = inverse ? "700 28px " + type : italic + size + "px " + face;
    ctx.font = font;
    if (inverse && !hi) ctx.letterSpacing = "5px";
    const width = Math.min(900, ctx.measureText(text).width + 74);
    const h = inverse ? 64 : 84;
    ctx.save();
    shadow();
    ctx.fillStyle = inverse ? accent : paper;
    ctx.fillRect(-width / 2, -h / 2, width, h);
    ctx.restore();
    label(text, font, 0, 1, width - 54, inverse ? "#fffaf0" : ink);
    ctx.restore();
  }
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, height);
  const boxes = arrangement(board.layout, format);
  images.forEach((img, i) => {
    const box = boxes[i];
    const w = box.width * 1080,
      h = box.height * height;
    const border = board.mood === "noir" ? 0 : 4;
    const frame = i >= 6 ? 13 : border;
    const bottom = i >= 6 ? 35 : border;
    ctx.save();
    ctx.translate(box.x * 1080 + w / 2, box.y * height + h / 2);
    ctx.rotate((box.angle * Math.PI) / 180);
    if (i >= 6) {
      ctx.save();
      shadow();
      ctx.fillStyle = "#fffaf1";
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.restore();
    }
    const dw = w - frame * 2,
      dh = h - frame - bottom;
    const scale = Math.max(dw / img.width, dh / img.height);
    const sw = dw / scale,
      sh = dh / scale;
    const { topic, mood } = board.photos[i];
    // The runner and the yoga pose extend almost to the top of the frame.
    const anchorTop = topic === "movement" && (mood === "linen" || mood === "wild");
    ctx.drawImage(
      img,
      (img.width - sw) / 2,
      anchorTop ? 0 : (img.height - sh) / 2,
      sw,
      sh,
      -w / 2 + frame,
      -h / 2 + frame,
      dw,
      dh,
    );
    if (i >= 6) {
      ctx.rotate(-0.06);
      ctx.fillStyle = "#e6d1aac2";
      ctx.fillRect(-74, -h / 2 - 17, 148, 38);
    }
    ctx.restore();
  });

  ctx.save();
  ctx.translate(540, height * 0.494);
  ctx.rotate(board.layout % 2 ? -0.019 : 0.019);
  const half = format === "wallpaper" ? 219 : 164;
  ctx.save();
  shadow();
  ctx.fillStyle = paper;
  ctx.fillRect(-335, -half, 670, half * 2);
  ctx.restore();
  ctx.scale(1, half / 219);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-320, -204, 640, 408);
  ctx.beginPath();
  for (const side of [-1, 1]) {
    ctx.moveTo(35 * side, -153);
    ctx.lineTo(150 * side, -153);
  }
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.fill(new Path2D("M0 -178 Q1 -154 20 -153 Q1 -152 0 -128 Q-1 -152 -20 -153 Q-1 -154 0 -178"));
  label("2027", "184px " + serif, 0, -50, 530, ink);
  label(words.theme, italic + (hi ? "60" : "82") + "px " + face, 0, 71, 572, ink);
  label(words.reminder, "700 30px " + type, 0, 155, 565, ink);
  ctx.restore();
  strip(words.phrase.toUpperCase(), 0.105, 28, true);
  strip(words.affirmation, 0.891, hi ? 38 : 52, false);
  return canvas;
}
