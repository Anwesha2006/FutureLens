import { useRef, useState } from "react";
import { Check, PencilLine, Star, Sparkles, Compass, Film, Ticket, Gem } from "lucide-react";
import { copy } from "../lib/copy";
import type { Lang } from "../lib/engine";
import { completedLines, type BingoState, type playfulResults } from "../lib/play";

const icons = [Film, Gem, Compass, Sparkles, Ticket];

export default function Activities({
  lang,
  details,
  cells,
  change,
}: {
  lang: Lang;
  details: ReturnType<typeof playfulResults>;
  cells: BingoState;
  change: (next: BingoState) => void;
}) {
  const { t, cancel } = copy(lang);
  const editor = useRef<HTMLDialogElement>(null);
  const [index, select] = useState(0);
  const [wording, write] = useState("");
  const lines = completedLines(cells);
  const count = cells.filter((c) => c.marked).length;
  const edit = t("Edit square", "खाना बदलें", "Square badlein");
  function update(i: number, patch: Partial<BingoState[number]>) {
    change(cells.map((cell, j) => (i === j ? { ...cell, ...patch } : cell)));
  }
  return (
    <>
      <section id="stats" tabIndex={-1}>
        <div className="stats-intro">
          <h2>{t("Your 2027 Stats", "आपके 2027 के आँकड़े", "Aapke 2027 Stats")}</h2>
          <p>
            {t(
              "Just for fun. These describe your picks, without predicting your future.",
              "बस मस्ती के लिए। ये आपकी पसंद की झलक हैं, कोई भविष्यवाणी नहीं।",
              "Sirf fun ke liye. Ye aapki choices ki jhalak hai, prediction nahi.",
            )}
          </p>
        </div>
        <dl className="stats-sheet">
          {details.stats.map(([title, value], i) => {
            const Icon = icons[i];
            return (
              <div key={title}>
                <dt>
                  <Icon size={20} aria-hidden="true" />
                  {title}
                </dt>
                <dd>{value}</dd>
              </div>
            );
          })}
        </dl>
      </section>
      <section id="bingo">
        <h2>{t("Your 2027 Bingo", "आपका 2027 बिंगो", "Aapka 2027 Bingo")}</h2>
        <p>
          {t(
            "Nine things you could try. Check off a square or use its pencil to make it yours. Three in a row wins.",
            "नौ चीज़ें जो आप आज़मा सकते हैं। पूरा होने पर निशान लगाएँ या पेंसिल से बदलें। एक सीध में तीन से जीतें।",
            "Nau cheezein jo aap try kar sakte hain. Tick karein ya pencil se badlein. Ek line mein teen se jeetein.",
          )}
        </p>
        <div className="bingo-sheet">
          <div className="bingo-count" role="status" aria-live="polite">
            <span>
              {count} / 9 {t("marked", "पूरे", "poore")}
            </span>
            {lines.length > 0 && (
              <strong key={lines.length}>
                <Star size={17} fill="currentColor" />
                {t("Bingo!", "बिंगो!", "Bingo!")} × {lines.length}
              </strong>
            )}
          </div>
          <div className="squares">
            {cells.map((cell, i) => {
              const text = cell.wording ?? details.bingo[i];
              return (
                <div key={i} className={lines.some((row) => row.includes(i)) ? "winner" : ""}>
                  <label>
                    <input
                      type="checkbox"
                      checked={cell.marked}
                      onChange={(e) => update(i, { marked: e.target.checked })}
                    />
                    <span aria-hidden="true">
                      {cell.marked ? (
                        <Check size={20} strokeWidth={3} />
                      ) : (
                        String(i + 1).padStart(2, "0")
                      )}
                    </span>
                    {text}
                  </label>
                  <button
                    aria-label={edit + " " + (i + 1)}
                    onClick={() => {
                      select(i);
                      write(text);
                      editor.current?.showModal();
                    }}
                  >
                    <PencilLine size={16} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        <dialog ref={editor} aria-labelledby="square-title">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const value = wording.trim();
              if (!value) return;
              update(index, { wording: value === details.bingo[index] ? undefined : value });
              editor.current?.close();
            }}
          >
            <h2 id="square-title">
              {edit} {index + 1}
            </h2>
            <input
              type="text"
              aria-labelledby="square-title"
              maxLength={60}
              value={wording}
              onChange={(e) => write(e.target.value)}
            />
            <small>
              {t(
                "Stays in this tab and off shared cards.",
                "इसी टैब तक सीमित। साझा कार्ड पर नहीं दिखेगा।",
                "Isi tab mein rahega. Share card par nahi dikhega.",
              )}
            </small>
            <button type="button" onClick={() => write(details.bingo[index])}>
              {t("Restore suggestion", "मूल सुझाव", "Original suggestion")}
            </button>
            <div className="actions">
              <button type="button" onClick={() => editor.current?.close()}>
                {cancel}
              </button>
              <button className="primary" disabled={!wording.trim()}>
                {t("Save", "सहेजें", "Save karein")}
              </button>
            </div>
          </form>
        </dialog>
      </section>
    </>
  );
}
