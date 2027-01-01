import { useEffect, useRef, useState } from "react";
import { ArrowDown, Download, Share2, Smartphone, RectangleVertical, X } from "lucide-react";
import type { Gender } from "../lib/quiz";
import { useDark } from "./theme";
import { copy } from "../lib/copy";
import type { Lang } from "../lib/engine";
import {
  type Board,
  type Goal,
  type Mood,
  type Photo,
  boardWords,
  fitScenes,
  photo,
  moods,
  moodNames,
  topics,
} from "../lib/vision";
import { type Format, sizes, arrangement, renderBoard } from "../lib/paint";
import { MoodPicker } from "./pickers";

type Props = {
  board: Board;
  gender: Gender;
  changeBoard: (board: Board) => void;
  priorities: Goal[];
  steady: boolean;
  lang: Lang;
};

export default function VisionBoard({
  board,
  gender,
  changeBoard,
  priorities,
  steady,
  lang,
}: Props) {
  const dark = useDark();
  const { t, labels, download } = copy(lang);
  const [format, setFormat] = useState<Format>("wallpaper");
  const [editing, edit] = useState<number | null>(null);
  const [retry, refresh] = useState(0);
  const [notice, show] = useState("");
  const [exported, ready] = useState<{
    board: Board;
    format: Format;
    lang: Lang;
    dark: boolean;
    file?: File;
  }>();
  const file =
    exported?.board === board &&
    exported.format === format &&
    exported.lang === lang &&
    exported.dark === dark
      ? exported.file
      : undefined;
  const canvas = useRef<HTMLCanvasElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const words = boardWords(lang, priorities, steady);
  const names = moodNames(lang);
  const captions = [
    ...labels,
    t("Savings", "बचत", "Bachat"),
    t("Movement", "व्यायाम", "Exercise"),
    t("Home", "घर", "Ghar"),
  ];
  const caption = (p: Photo) => captions[topics.indexOf(p.topic)] + " · " + names[p.mood];
  const failed =
    exported?.board === board &&
    exported.format === format &&
    exported.lang === lang &&
    exported.dark === dark &&
    !file;
  const replace = t("Replace photo", "चित्र बदलें", "Photo badlein");

  useEffect(() => {
    let current = true;
    const info = { board, format, lang, dark };
    renderBoard(board, boardWords(lang, priorities, steady), lang, format, dark)
      .then((image) => {
        if (!current) return;
        canvas.current!.getContext("2d")!.drawImage(image, 0, 0);
        image.toBlob((blob) => {
          if (!current) return;
          const file = blob
            ? new File([blob], "FutureLens-2027-" + format + ".png", { type: "image/png" })
            : undefined;
          ready({ ...info, file });
        }, "image/png");
      })
      .catch(() => {
        if (current) ready(info);
      });
    return () => {
      current = false;
    };
  }, [board, format, lang, priorities, steady, retry, dark]);

  function restyle(mood: Mood) {
    if (mood === board.mood) return;
    // Swap the two palettes so even hand-picked photos stay distinct.
    const photos = board.photos.map((item) => ({
      ...item,
      picked: item.mood === board.mood || item.mood === mood ? undefined : item.picked,
      mood: item.mood === board.mood ? mood : item.mood === mood ? board.mood : item.mood,
    }));
    show("");
    changeBoard({ ...board, mood, photos: fitScenes(photos, gender) });
  }
  function save() {
    if (!file) return;
    const link = document.createElement("a");
    link.href = URL.createObjectURL(file);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  async function share() {
    if (!file) return;
    show("");
    try {
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    save();
    show(
      t(
        "Sharing unavailable. Saving a PNG instead.",
        "साझा नहीं हो पाया। PNG सहेज रहे हैं।",
        "Share nahi hua. PNG save ho raha hai.",
      ),
    );
  }
  const options =
    editing === null
      ? []
      : topics
          .flatMap((topic) => moods.map((mood) => ({ topic, mood })))
          .filter(
            (p) => !board.photos.some((item) => item.topic === p.topic && item.mood === p.mood),
          )
          .sort(
            (a, b) =>
              Number(b.topic === board.photos[editing].topic) -
              Number(a.topic === board.photos[editing].topic),
          );

  return (
    <section className="vision" id="vision" tabIndex={-1}>
      <div className="vision-title">
        <div className="eyebrow">
          2027 <i /> {t("Vision board", "विज़न बोर्ड", "Vision board")}
        </div>
        <h2>{words.theme}</h2>
        <p>
          {t(
            "An imagined year. Tap any photo to replace it.",
            "एक काल्पनिक साल। किसी भी चित्र को बदलने के लिए उसे चुनें।",
            "Ek imaginary saal. Photo badalne ke liye usse tap karein.",
          )}
        </p>
      </div>
      <div className="artwork" style={{ aspectRatio: "1080 / " + sizes[format] }}>
        <canvas
          ref={canvas}
          width={1080}
          height={sizes[format]}
          aria-label={Object.values(words).join(" · ")}
          style={{ visibility: file ? "visible" : "hidden" }}
        />
        {file ? (
          arrangement(board.layout, format).map((box, i) => (
            <button
              key={i}
              aria-label={replace + " " + (i + 1) + " · " + caption(board.photos[i])}
              style={{
                left: box.x * 100 + "%",
                top: box.y * 100 + "%",
                width: box.width * 100 + "%",
                height: box.height * 100 + "%",
                transform: "rotate(" + box.angle + "deg)",
              }}
              onClick={() => {
                edit(i);
                dialog.current?.showModal();
              }}
            />
          ))
        ) : (
          <div role="status">
            {failed ? (
              <button
                onClick={() => {
                  ready(undefined);
                  refresh(retry + 1);
                }}
              >
                {t("Retry image", "फिर कोशिश करें", "Retry karein")}
              </button>
            ) : (
              t("Composing your board…", "बोर्ड बन रहा है…", "Board ban raha hai…")
            )}
          </div>
        )}
      </div>
      <div className="studio">
        <h3>{t("Aesthetic", "अंदाज़", "Style")}</h3>
        <MoodPicker lang={lang} value={board.mood} change={restyle} />
        <h3>{t("Format", "आकार", "Size")}</h3>
        <div className="formats">
          {(["wallpaper", "instagram"] as const).map((f) => (
            <button
              key={f}
              aria-pressed={format === f}
              onClick={() => {
                show("");
                setFormat(f);
              }}
            >
              {f === "wallpaper" ? <Smartphone /> : <RectangleVertical />}
              <span>
                {f === "wallpaper" ? t("Wallpaper", "वॉलपेपर", "Wallpaper") : "Instagram"}
                <small>1080 × {sizes[f]}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="actions">
          <button className="primary" disabled={!file} onClick={save}>
            <Download />
            {download}
          </button>
          <button disabled={!file} onClick={share}>
            <Share2 size={18} />
            {t("Share", "साझा करें", "Share")}
          </button>
        </div>
        <small role="status">{notice}</small>
        <small>
          {t(
            "Only this preview is shared. It may hint at your goals. Your answers, note and scores stay out of the image.",
            "सिर्फ़ यह चित्र साझा होगा। इससे लक्ष्यों का संकेत मिल सकता है। जवाब, नोट और अंक शामिल नहीं हैं।",
            "Sirf yeh preview share hoga. Goals ka andaaza lag sakta hai. Jawaab, note aur scores image mein nahi hain.",
          )}
        </small>
        <a href="#stats">
          {t("Your 2027 Stats", "आपके 2027 के आँकड़े", "Aapke 2027 Stats")} <ArrowDown size={17} />
        </a>
      </div>
      <dialog ref={dialog} aria-labelledby="replace-title" onClose={() => edit(null)}>
        <button
          className="close"
          aria-label={t("Close", "बंद करें", "Band karein")}
          onClick={() => dialog.current?.close()}
        >
          <X />
        </button>
        <h2 id="replace-title">{replace}</h2>
        <div className="gallery">
          {options.map((item) => (
            <button
              key={caption(item)}
              aria-label={caption(item)}
              title={caption(item)}
              style={{ backgroundImage: "url(" + photo(item.mood, item.topic) + ")" }}
              onClick={() => {
                const photos = board.photos.map((p, i) =>
                  i === editing ? { ...item, picked: true as const } : p,
                );
                show("");
                changeBoard({ ...board, photos });
                dialog.current?.close();
              }}
            />
          ))}
        </div>
      </dialog>
    </section>
  );
}
