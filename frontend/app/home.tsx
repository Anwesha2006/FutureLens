import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  Camera,
  Check,
  Clock3,
  Compass,
  Heart,
  Coffee,
  Bed,
  Music,
  X,
  PenLine,
  CircleCheck,
  FileText,
  IceCreamCone,
} from "lucide-react";
import { copy } from "../lib/copy";
import type { Lang } from "../lib/engine";
import { imagine } from "../lib/reveal";
import Scratch from "./scratch";
import { Stamp } from "./stationery";

// Public example only. Never use session data on the landing page.
const example = {
  chapter: 1,
  stage: 4,
  wish: 0,
  unfinished: 1,
  blocker: 4,
  identity: 3,
  response: 4,
  release: 0,
  spoiler: 4,
};
const icons = [Compass, FileText, Music, PenLine, IceCreamCone, Coffee, Bed, Heart, Camera];
type Preview = "bingo" | "photo" | "stats" | "letter" | "ticket";

function Year() {
  return (
    <span className="roll-year" aria-hidden="true">
      {Array.from("2027", (digit, i) => (
        <span key={i}>
          <span data-lead={[7, 8, 9].map((n) => (Number(digit) + n) % 10).join("\n")}>{digit}</span>
        </span>
      ))}
    </span>
  );
}

function Smiley() {
  return (
    <svg className="grin" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill="#ffdf1b" stroke="currentColor" strokeWidth="2.5" />
      <ellipse cx="37" cy="37" rx="5" ry="12" />
      <ellipse cx="63" cy="37" rx="5" ry="12" />
      <path
        d="M17 56Q48 106 83 56M13 60l9-8m56 0 9 8"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

function Previews({ lang }: { lang: Lang }) {
  const { t, signed, cancel } = copy(lang);
  const sample = imagine(example, lang);
  const names = {
    bingo: t("2027 Bingo", "2027 बिंगो", "2027 Bingo"),
    photo: t("Camera Roll", "कैमरा रोल", "Camera Roll"),
    stats: t("2027 Stats", "2027 के आँकड़े", "2027 Stats"),
    letter: t("Letter to myself", "ख़ुद को ख़त", "Khud ko khat"),
    ticket: t("Scratch Card", "स्क्रैच कार्ड", "Scratch Card"),
  };
  const greeting = t("Dear me,", "मेरे नाम,", "Dear me,");
  const peek = t("Sample", "उदाहरण", "Sample");
  const modal = useRef<HTMLDialogElement>(null);
  const [open, select] = useState<Preview | null>(null);
  const [shown, reveal] = useState(false);
  const [marks, mark] = useState([0, 4, 8]);
  function preview(type: Preview) {
    return {
      className: "peek peek-" + type,
      "aria-label": peek + " · " + names[type],
      "aria-haspopup": "dialog" as const,
      onClick: () => {
        select(type);
        reveal(false);
        modal.current?.showModal();
      },
    };
  }
  return (
    <>
      <div className="montage">
        <svg className="asterisk" viewBox="0 0 100 100" aria-hidden="true">
          {[0, 30, 60, 90, 120, 150].map((angle) => (
            <path
              key={angle}
              d="M50 0V100"
              stroke="currentColor"
              strokeWidth="13"
              transform={"rotate(" + angle + " 50 50)"}
            />
          ))}
        </svg>
        <svg className="spring" viewBox="0 0 136 100" aria-hidden="true">
          <path
            d="M9 77C52 94 84 41 60 37S30 84 89 67C137 53 122 9 102 17Q78 28 120 60"
            stroke="currentColor"
            strokeWidth="10"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
        <button {...preview("bingo")}>
          <b>{names.bingo}</b>
          <span className="bingo-icons">
            {icons.map((Icon, i) => (
              <span key={i}>
                {marks.includes(i) ? (
                  <i>
                    <Check strokeWidth={3} />
                  </i>
                ) : (
                  <Icon strokeWidth={2.15} />
                )}
              </span>
            ))}
          </span>
        </button>
        <button {...preview("photo")}>
          <Image
            src={sample.frames[2].src}
            width={408}
            height={408}
            unoptimized
            loading="eager"
            alt=""
          />
          <span>
            {names.photo} <Heart strokeWidth={2.6} />
          </span>
        </button>
        <button {...preview("stats")}>
          <b>{names.stats}</b>
          <span className="mini-chart">
            {[29, 52, 42, 72, 100].map((height, i) => (
              <i key={i} style={{ height: height + "%" }} />
            ))}
          </span>
          <span className="mini-stat">{sample.stats[3].join(" · ")}</span>
        </button>
        <button {...preview("letter")}>
          <Stamp />
          <b>{greeting}</b>
          <span>{sample.note}</span>
          <svg viewBox="0 0 80 44" aria-hidden="true">
            <path
              d="M34 41C8 22 7 2 17 4Q26 4 33 22C40 1 69 -9 61 12Q57 23 29 40M9 39Q42 31 77 30"
              fill="none"
              stroke="currentColor"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <Smiley />
        <span className="peek-hint">
          {t("Tap a card", "कार्ड छुएँ", "Card tap karein")}
          <svg viewBox="0 0 100 55" aria-hidden="true">
            <path
              d="M3 39Q54 70 94 6M66 11 94 5 92 32"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </span>
        <button {...preview("ticket")}>
          <span className="ticket-content">
            <b>{names.ticket}</b>
            <span className="foil">
              <span>???</span>
            </span>
          </span>
          <span className="stub">
            <i />
            2027
          </span>
        </button>
      </div>
      <dialog
        className="example"
        ref={modal}
        onClose={() => select(null)}
        aria-labelledby="preview-heading"
      >
        <button className="close" aria-label={cancel} onClick={() => modal.current?.close()}>
          <X />
        </button>
        {open && (
          <>
            <small>{peek} / FutureLens</small>
            <h2 id="preview-heading">{names[open]}</h2>
            {open === "ticket" && (
              <>
                <p>{t("Fictional spoiler", "काल्पनिक झलक", "Fictional spoiler")}</p>
                <Scratch
                  lang={lang}
                  twist={sample.twist}
                  animate
                  revealed={shown}
                  reveal={() => reveal(true)}
                />
              </>
            )}
            {open === "letter" && (
              <>
                <b>{greeting}</b>
                {sample.letterToMyself.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                <strong>— {signed}</strong>
              </>
            )}
            {open === "stats" && (
              <dl>
                {sample.stats.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            )}
            {open === "photo" && (
              <div className="sample-photos">
                {sample.frames.map(({ src, caption }) => (
                  <figure key={src}>
                    <Image src={src} alt="" width={408} height={408} unoptimized />
                    <figcaption>{caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}
            {open === "bingo" && (
              <div className="sample-board">
                {sample.bingo.map((square, i) => (
                  <button
                    key={i}
                    aria-pressed={marks.includes(i)}
                    onClick={() =>
                      mark(marks.includes(i) ? marks.filter((m) => m !== i) : [...marks, i])
                    }
                  >
                    {square}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </dialog>
    </>
  );
}

export default function Home({
  lang,
  start,
  action,
}: {
  lang: Lang;
  start: () => void;
  action: string;
}) {
  const { t, your, headline, intro } = copy(lang);
  return (
    <section className="hero">
      <div className="pitch">
        <h1 aria-label={your + " 2027, " + headline}>
          <span>
            {your} <Year />,
            <svg className="rays" viewBox="0 0 85 85" aria-hidden="true">
              <path d="M11 41 19 6Q25 1 26 9L18 42ZM32 52 65 17Q75 15 72 25L38 57ZM45 67 79 61Q87 64 80 70L46 74Z" />
            </svg>
          </span>
          <span>
            {headline}
            <svg
              className="underline"
              viewBox="0 0 460 30"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path d="M3 20Q190 -11 444 9Q470 14 448 16Q223 5 7 27Q-3 27 3 20ZM163 23Q276 9 384 14Q415 18 387 20Q257 19 169 29Q153 29 163 23Z" />
            </svg>
          </span>
        </h1>
        <p>{intro}</p>
        <button className="primary" onClick={start}>
          {action}
          <ArrowRight strokeWidth={2.6} />
        </button>
        <div className="facts">
          <Clock3 />
          {t("2 minutes", "2 मिनट", "2 minute")}
          <b />
          <CircleCheck />
          {t("No sign-up", "बिना खाते के", "Bina sign-up")}
        </div>
      </div>
      <Previews lang={lang} />
    </section>
  );
}
