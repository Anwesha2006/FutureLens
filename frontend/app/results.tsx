import { useEffect, useRef, useState } from "react";
import { RotateCcw, Plus, Compass, BookOpen, Target, Wallet, Heart, Moon } from "lucide-react";
import { dimensions, Habits, habits, Lang, Result, score, weights, Feature } from "../lib/engine";
import { copy } from "../lib/copy";
import { Story } from "../lib/story";
import VisionBoard from "./vision-board";
import { compose, type Board, type Goal } from "../lib/vision";
import {
  genderChoices,
  type Quiz,
  assumptions,
  boardContext,
  scenarioInputs,
  wishMood,
} from "../lib/quiz";
import { imagine } from "../lib/reveal";
import Reveal from "./reveal";
import { PriorityPicker } from "./pickers";
import Activities from "./activities";
import type { BingoState } from "../lib/play";
import Keepsake from "./share";

type BoardState = {
  boardState: "ask" | "choose" | "skip" | "ready";
  board?: Board;
  priorities?: Goal[];
  draft?: Goal[];
};
type Props = BoardState & {
  updateBoard: (patch: Partial<BoardState>) => void;
  lang: Lang;
  bingo: BingoState;
  changeBingo: (bingo: BingoState) => void;
  quiz: Quiz;
  name: string;
  revealed: boolean;
  reveal: () => void;
  edit: () => void;
  result: Result;
  story: Story;
  source: string;
  animate: boolean;
  skip: () => void;
  skipLabel: string;
  restart: () => void;
};
const icons = [BookOpen, Target, Wallet, Heart, Moon, Compass];
export default function Results(props: Props) {
  const {
    lang,
    quiz,
    result,
    board,
    boardState,
    priorities = [],
    updateBoard,
    story,
    source,
    restart,
    revealed,
  } = props;
  const c = copy(lang),
    { t } = c;
  const answers = scenarioInputs(quiz);
  const reasons = assumptions(quiz);
  const details = imagine(quiz, lang);
  const edition = story.edition;
  if (edition) {
    details.story = [edition.opening, edition.turn, edition.ending];
    details.stats = details.stats.map(([label], i) => [label, edition.stats[i]]);
  }
  const { label, tactic, response, note, wishes } = details;
  const calendar = [
    ["wish", wishes[0][2]],
    ["unfinished", wishes[1][2]],
    ["response", response],
    ["identity", wishes[2][2]],
    ["release", note],
    ["blocker", tactic],
    ["stage", details.frames[0].caption],
    ["unfinished", details.frames[1].caption],
    ["release", note],
    ["wish", details.frames[2].caption],
    ["identity", details.frames[3].caption],
    ["wish", wishes[0][2]],
  ] as const;
  const focus = [
    label("stage"),
    label("identity"),
    label("wish"),
    label("response"),
    label("release"),
    label("unfinished"),
  ];
  const draft = props.draft ?? [];
  const previous = useRef(boardState);
  useEffect(() => {
    if (previous.current === boardState) return;
    previous.current = boardState;
    const id = boardState === "ready" ? "vision" : boardState === "skip" ? "stats" : "board-offer";
    const target = document.getElementById(id);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "start" });
  }, [boardState]);
  const active = boardState === "ready" || boardState === "skip";
  const [values, set] = useState<Habits>(result.scenarios[0].habits);
  const indices = score({ ...answers, ...values }, result.indices);
  const [current, select] = useState<number | null>(0);
  return (
    <article className={props.animate ? "in-motion" : ""}>
      <Reveal {...props} details={details} />
      {revealed && (
        <>
          <section id="board-offer" tabIndex={-1}>
            {boardState === "ask" ? (
              <>
                <h2>
                  {t(
                    "Want a personal 2027 vision board?",
                    "अपना 2027 विज़न बोर्ड बनाएँ?",
                    "Apna 2027 vision board banaayein?",
                  )}
                </h2>
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() =>
                      updateBoard({
                        boardState: "choose",
                        draft: priorities.length ? priorities : undefined,
                      })
                    }
                  >
                    {t("Yes, create mine", "हाँ, बनाएँ", "Haan, banaayein")}
                  </button>
                  <button onClick={() => updateBoard({ boardState: "skip" })}>
                    {t("Not now", "अभी नहीं", "Abhi nahi")}
                  </button>
                </div>
              </>
            ) : boardState === "choose" ? (
              <>
                <h2 id="theme-title">
                  {t("Choose your board themes", "बोर्ड के विषय चुनें", "Board themes chunein")}
                </h2>
                <PriorityPicker
                  lang={lang}
                  value={draft}
                  change={(list) => updateBoard({ draft: list.length ? list : undefined })}
                />
                <div className="actions">
                  <button
                    onClick={() =>
                      updateBoard({ boardState: board ? "ready" : "skip", draft: undefined })
                    }
                  >
                    {board ? c.cancel : t("Not now", "अभी नहीं", "Abhi nahi")}
                  </button>
                  <button
                    disabled={!draft.length}
                    className="primary"
                    onClick={() => {
                      const next = compose(
                        answers,
                        draft,
                        board?.mood ?? wishMood[quiz.wish],
                        boardContext(quiz),
                        Math.floor(Math.random() * 65536),
                        genderChoices[quiz.gender],
                        edition?.scenes,
                      );
                      updateBoard({
                        boardState: "ready",
                        board: next,
                        priorities: draft,
                        draft: undefined,
                      });
                    }}
                  >
                    {t("Create my board", "मेरा बोर्ड बनाएँ", "Board banaayein")}
                  </button>
                </div>
              </>
            ) : (
              <button
                onClick={() =>
                  updateBoard({
                    boardState: "choose",
                    draft: priorities.length ? priorities : undefined,
                  })
                }
              >
                {board
                  ? t("Change board themes", "बोर्ड के विषय बदलें", "Board themes badlein")
                  : t("Create a vision board", "विज़न बोर्ड बनाएँ", "Vision board banaayein")}
              </button>
            )}
          </section>
          {boardState === "ready" && board && (
            <VisionBoard
              lang={lang}
              board={board}
              gender={genderChoices[quiz.gender]}
              priorities={priorities}
              steady={answers.consistency >= 4}
              changeBoard={(board) => updateBoard({ board })}
            />
          )}
          {active && (
            <>
              <Activities
                lang={lang}
                details={details}
                cells={props.bingo}
                change={props.changeBingo}
              />
              <section id="outlook" tabIndex={-1}>
                <div className="eyebrow">
                  01 <i />
                  {label("wish")}
                </div>
                <h2>{t("Six sides of your year", "साल के छह पहलू", "Saal ke chhe pehlu")}</h2>
                <p>
                  {t(
                    "These fictional indices run from zero to a hundred. Each simulated habit starts at 3/5. A related choice adds one point. These are assumptions for exploring possibilities, never odds or measurements of your habits.",
                    "हर काल्पनिक आदत 3/5 से शुरू होती है। संबंधित चुनाव पर एक अंक जुड़ता है। ये मान्यताएँ हैं, संभावना या आदतों का माप नहीं।",
                    "Har imagined habit 3/5 se shuru hoti hai. Related choice se ek point judta hai. Ye assumptions hain, real habits ya event ke chances nahi.",
                  )}
                </p>
                {source === "gemini" && (
                  <small>
                    {t(
                      "Fictional scenes and suggestions by Gemini",
                      "Gemini से सुझाव",
                      "Gemini ke prompts",
                    )}
                  </small>
                )}
                <div className="dimensions">
                  {dimensions.map((d, i) => {
                    const Icon = icons[i];
                    return (
                      <div key={d}>
                        <Icon size={22} />
                        <strong>{result.indices[d]}</strong>
                        <h3>{c.dim[i]}</h3>
                        <small>{focus[i]}</small>
                        <p>{edition?.possibilities[i] ?? details.possibilities[i]}</p>
                        <p className="try">
                          <b>{t("Try this", "आज़माएँ", "Try karein")}</b>{" "}
                          {story.dimensions[i].reflection}
                        </p>
                        <details>
                          <summary>{t("How it’s calculated", "गणना देखें", "Hisaab dekhein")}</summary>
                          {(result.explanations[d] as Feature[]).map((k) => (
                            <div className="reason" key={k}>
                              <div>
                                {c.names[k]}
                                {reasons[k] && <small>+1 · {label(reasons[k])}</small>}
                              </div>
                              <span>
                                {answers[k] ?? t("Skipped → 3", "छोड़ा → 3", "Skip → 3")}/5 ·{" "}
                                {Object.entries(weights[d]).find(([key]) => key === k)?.[1]}%
                              </span>
                            </div>
                          ))}
                          <small>
                            {t(
                              "Map each rating from 1–5 to 0–100, then take the weighted average.",
                              "1–5 को 0–100 में बदलकर भार के अनुसार औसत लेते हैं।",
                              "1–5 ko 0–100 mein badal kar weighted average lete hain.",
                            )}
                          </small>
                        </details>
                      </div>
                    );
                  })}
                </div>
                <small>
                  {result.source === "synthetic_model"
                    ? t(
                        "Model estimate · Linear regression learned these rules from synthetic profiles only.",
                        "मॉडल अनुमान · रैखिक प्रतिगमन ने ये नियम केवल कृत्रिम नमूनों से सीखे।",
                        "Model estimate · Linear regression ne ye rules sirf synthetic profiles se seekhe hain.",
                      )
                    : t(
                        "Rule-based simulation · Calculated directly from weights.",
                        "नियम आधारित गणना · सीधे भार से।",
                        "Rule-based simulation · Seedha weights se.",
                      )}
                </small>
              </section>
              <section className="timeline">
                <div className="eyebrow">
                  02 <i />
                  2027
                </div>
                <h2>{t("A year in small steps", "छोटे कदमों का साल", "Chhote kadmon ka saal")}</h2>
                {story.monthlyThemes.map(({ theme, prompt }, i) => (
                  <div key={i}>
                    <button
                      aria-expanded={i === current}
                      aria-controls={"month" + i}
                      onClick={() => select(current === i ? null : i)}
                    >
                      <span>{c.months[i]}</span>
                      {theme}
                      <Plus size={18} />
                    </button>
                    <p id={"month" + i} hidden={i !== current}>
                      <strong>{label(calendar[i][0])}</strong> · {calendar[i][1]}
                      <br />
                      {prompt}
                    </p>
                  </div>
                ))}
              </section>
              <section>
                <div className="eyebrow">
                  03 <i />
                  {t("Multiverse", "अलग संभावनाएँ", "Multiverse")}
                </div>
                <h2>{t("What if things changed?", "अगर कुछ बदल जाए?", "Agar kuch badal jaaye?")}</h2>
                <p>
                  {t(
                    "Try another path or adjust a habit. Presets shift three ratings up or down by one or two steps, within the scale. Changes are relative to your original indices. These are assumptions, not causes.",
                    "दूसरा रास्ता चुनें या आदत बदलें। तय रास्तों में तीन अंक सीमा के अंदर एक या दो कदम बदलते हैं। अंतर मूल अंकों से है। ये कल्पनाएँ हैं, कारण नहीं।",
                    "Doosra raasta chunein ya habit badlein. Presets teen ratings ko limit mein ek ya do step badalte hain. Farq original scores se hai. Ye assumptions hain, causes nahi.",
                  )}
                </p>
                <small>
                  {label("identity")} · {label("wish")}
                </small>
                <div className="paths">
                  {result.scenarios.map((p, i) => (
                    <button
                      key={p.id}
                      aria-pressed={
                        habits.every((k) => values[k] === p.habits[k]) && values === p.habits
                      }
                      onClick={() => set(p.habits)}
                    >
                      {c.paths[i]}
                    </button>
                  ))}
                </div>
                <div className="simulator">
                  <div>
                    {habits.map((k) => (
                      <label key={k}>
                        {c.names[k]}
                        <b>{values[k]} / 5</b>
                        <input
                          type="range"
                          min={1}
                          max={5}
                          value={values[k]}
                          onChange={(e) => set({ ...values, [k]: Number(e.target.value) })}
                        />
                      </label>
                    ))}
                    <button onClick={() => set(result.scenarios[0].habits)}>
                      <RotateCcw size={16} />
                      {t("Reset to baseline", "मूल स्थिति", "Reset karein")}
                    </button>
                  </div>
                  <div aria-live="polite" aria-atomic="true">
                    {dimensions.map((d, i) => {
                      const delta = indices[d] - result.indices[d];
                      return (
                        <div key={d} className="bar">
                          {c.dim[i]}
                          <span>
                            {indices[d]}{" "}
                            <b>
                              {delta > 0 ? "+" : ""}
                              {delta || "±0"}
                            </b>
                          </span>
                          <div>
                            <div style={{ width: indices[d] + "%" }} />
                            <i style={{ left: result.indices[d] + "%" }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
              <Keepsake
                financial={quiz.wish === 1}
                key={lang}
                lang={lang}
                indices={result.indices}
                profile={result.profile}
              />
            </>
          )}
        </>
      )}
      <button className="restart" onClick={restart}>
        <RotateCcw size={17} />
        {c.restart}
      </button>
    </article>
  );
}
