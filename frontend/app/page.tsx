"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Globe2,
  Clock3,
  UserRoundX,
  LockKeyhole,
  Check,
  X,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";
import { languages, Lang, Result, scenarioSchema, simulate } from "../lib/engine";
import { copy } from "../lib/copy";
import { brief, responseSchema, template } from "../lib/story";
import { boardSchema, moods, topics, photo, prioritiesSchema } from "../lib/vision";
import { quizSchema, fields, nickname, scenarioInputs, type Quiz } from "../lib/quiz";
import Results from "./results";
import { bingoSchema, emptyBingo } from "../lib/play";
import { CardStack } from "./stationery";

const key = "futurelens-v1";
const session = z.strictObject({
  lang: z.enum(languages),
  name: z.string().max(40),
  choices: quizSchema.partial(),
  step: z.number().int().min(0).max(9),
  revealed: z.boolean(),
  boardState: z.enum(["ask", "choose", "skip", "ready"]),
  priorities: prioritiesSchema.optional(),
  draft: prioritiesSchema.optional(),
  board: boardSchema.optional(),
  bingo: bingoSchema.default(emptyBingo),
  view: z.enum(["home", "quiz", "result"]),
  local: z.boolean(),
  result: scenarioSchema.optional(),
  stories: z.partialRecord(z.enum(languages), responseSchema),
});
type Session = z.infer<typeof session>;
const initial: Session = {
  lang: "en",
  name: "",
  choices: {},
  step: 0,
  view: "home",
  local: false,
  revealed: false,
  boardState: "ask",
  bingo: emptyBingo(),
  stories: {},
};
function restore(): Session {
  try {
    const data = session.parse(JSON.parse(sessionStorage.getItem(key) || "null"));
    if (data.step || data.result) nickname.parse(data.name);
    if (data.step > 1 && fields.slice(0, data.step - 1).some((k) => data.choices[k] === undefined))
      return initial;
    if (data.view === "result" && !data.result) return initial;
    if (data.result) {
      quizSchema.parse(data.choices);
      if (!data.stories[data.lang]) return initial;
      if (data.boardState === "ready" && !data.board) return initial;
      if (data.board && !data.priorities) return initial;
    }
    return data;
  } catch {
    return initial;
  }
}
function Star() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0" />
    </svg>
  );
}
function Mark() {
  return (
    <svg
      width="45"
      height="45"
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.45"
    >
      <circle cx="24" cy="24" r="16" />
      <ellipse cx="24" cy="24" rx="25" ry="8.5" transform="rotate(-38 24 24)" />
      <path
        fill="currentColor"
        stroke="none"
        d="M24 10Q25 23 36 24Q25 25 24 38Q23 25 12 24Q23 23 24 10"
      />
      <circle cx="41" cy="10" r="2" fill="currentColor" />
    </svg>
  );
}
async function request(path: string, body: unknown, cancel: AbortSignal, ms: number) {
  const response = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.any([cancel, AbortSignal.timeout(ms)]),
  });
  if (!response.ok) throw Error("Unavailable");
  return response.json();
}
export default function Page() {
  const [state, setState] = useState(initial);
  const [remember, save] = useState(false);
  const [busy, status] = useState(0);
  const [animate, motion] = useState(false);
  const [panel, open] = useState<"privacy" | "how" | "erase" | "restart" | null>(null);
  const [error, invalid] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const task = useRef<AbortController | null>(null);
  const main = useRef<HTMLElement>(null);
  const { lang, step, name, choices, view, result, stories, local } = state;
  const c = copy(lang),
    { t } = c;
  const home = view === "home",
    field = fields[step - 1],
    value = choices[field];
  const update = (patch: Partial<Session>) => setState((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    // Fetch the same local set for everyone, independent of their answers.
    // Keep the originals available for editing after connectivity drops.
    const catalog = moods.flatMap((mood) =>
      topics.map((topic) => {
        const image = new Image();
        image.fetchPriority = "low";
        image.src = photo(mood, topic);
        return image;
      }),
    );
    queueMicrotask(() => {
      const data = restore();
      if (data !== initial) {
        setState(data);
        save(true);
      }
    });
    return () => {
      catalog.length = 0;
      task.current?.abort();
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "mix" ? "hi-Latn" : lang;
    if (remember)
      try {
        sessionStorage.setItem(key, JSON.stringify(state));
      } catch {
        queueMicrotask(() => save(false));
      }
  }, [state, remember, lang]);
  const isBusy = busy !== 0;
  useEffect(() => {
    window.scrollTo(0, 0);
    if (view !== "home") main.current?.focus({ preventScroll: true });
  }, [view, step, isBusy]);
  useEffect(() => {
    if (panel) dialog.current?.showModal();
    else dialog.current?.close();
  }, [panel]);
  function forget() {
    save(false);
    try {
      sessionStorage.removeItem(key);
    } catch {}
  }
  function reset() {
    forget();
    invalid(false);
    motion(false);
    setState(panel === "restart" ? { ...initial, lang, view: "quiz" } : initial);
    open(null);
  }
  function switchLanguage(next: Lang) {
    if (result && !stories[next]) {
      const a = scenarioInputs(quizSchema.parse(choices));
      const story = template(brief(next, a, result.indices, ""));
      update({ lang: next, stories: { ...stories, [next]: { source: "template", story } } });
    } else update({ lang: next });
  }
  async function reveal(quiz: Quiz) {
    const a = scenarioInputs(quiz);
    const controller = new AbortController(),
      signal = controller.signal;
    task.current = controller;
    status(1);
    motion(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    let outcome: Result = simulate(a),
      ai = false;
    if (!local)
      try {
        const data = z
          .object({ result: scenarioSchema, ai: z.boolean() })
          .parse(await request("scenario", { answers: a, seed: 2027 }, signal, 4200));
        outcome = data.result;
        ai = data.ai;
      } catch {
        /* The local simulation is ready. */
      }
    if (signal.aborted) return;
    status(2);
    const summary = brief(lang, a, outcome.indices, "");
    let narrative: z.infer<typeof responseSchema> = {
      source: "template",
      story: template(summary),
    };
    if (ai)
      try {
        narrative = responseSchema.parse(await request("narrative", summary, signal, 13500));
      } catch {
        /* Keep the local outlook. */
      }
    if (signal.aborted) return;
    update({
      view: "result",
      result: outcome,
      choices: quiz,
      stories: { [lang]: narrative },
    });
    status(0);
    task.current = null;
  }
  function next(option = value) {
    if (busy) return;
    if (!step) {
      const parsed = nickname.safeParse(name);
      if (!parsed.success) {
        invalid(true);
        return;
      }
      update({ name: parsed.data, step: 1 });
    } else {
      if (option === undefined) {
        invalid(true);
        return;
      }
      const selected = { ...choices, [field]: option };
      update({ choices: selected, step: Math.min(9, step + 1) });
      if (step === 9) void reveal(quizSchema.parse(selected));
    }
    invalid(false);
  }
  const active = stories[lang];
  const label = t("Language", "भाषा", "Bhasha");
  const skipAnim = t("Skip animation", "एनिमेशन छोड़ें", "Animation skip karein");
  const storage = t(
    "Save my nickname, choices, results and bingo edits in this tab until it closes.",
    "टैब बंद होने तक मेरा नाम, चुनाव, नतीजे और बिंगो बदलाव सहेजें।",
    "Tab band hone tak naam, choices, results aur bingo edits save karein.",
  );
  return (
    <div className={"shell " + (home ? "landing" : view) + (busy ? " busy" : "")} data-lang={lang}>
      <div className="sky" aria-hidden="true" />
      <div className="stars" aria-hidden="true" />
      <header>
        <button
          className="brand"
          disabled={!!busy}
          onClick={() => {
            update({ view: "home" });
            invalid(false);
          }}
        >
          <Mark />
          FutureLens
        </button>
        <nav>
          <button className="how" onClick={() => open("how")}>
            {c.how}
          </button>
          <label className="language">
            <Globe2 size={17} />
            <span>{{ en: "English", hi: "हिन्दी", mix: "Hinglish" }[lang]}</span>
            <ChevronDown size={15} />
            <select
              disabled={!!busy}
              value={lang}
              aria-label={label}
              onChange={(e) => switchLanguage(e.target.value as Lang)}
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी</option>
              <option value="mix">Hinglish</option>
            </select>
          </label>
        </nav>
      </header>
      <main ref={main} tabIndex={-1}>
        {home ? (
          <section className="hero">
            <div className="eyebrow">
              <Star />
              {t("A message from 2027", "2027 का संदेश", "2027 se ek paighaam")}
              <i />
            </div>
            <h1>
              {c.title}
              <em>{c.italic}</em>
            </h1>
            <p>{c.intro}</p>
            <button
              className="primary"
              onClick={() => update({ view: result ? "result" : "quiz" })}
            >
              {result
                ? t("Return to my 2027", "मेरा 2027 देखें", "Mera 2027 dekhein")
                : name
                  ? t("Continue my journey", "आगे बढ़ें", "Aage badhein")
                  : c.explore}
              <ArrowRight />
            </button>
            <div className="facts">
              <Clock3 />
              {t("2 minutes", "2 मिनट", "2 minute")}
              <b />
              <UserRoundX />
              {t("No sign-up", "बिना खाते के", "Bina sign-up")}
            </div>
          </section>
        ) : busy ? (
          <section className="loading">
            <CardStack animate={animate} />
            <h1 role="status" aria-live="polite">
              {busy === 1
                ? t("Gathering your picks…", "आपके चुनाव समेट रहे हैं…", "Aapki choices jod rahe hain…")
                : t(
                    "Putting your story together…",
                    "आपकी कहानी बन रही है…",
                    "Aapki kahaani bana rahe hain…",
                  )}
            </h1>
            {animate && <button onClick={() => motion(false)}>{skipAnim}</button>}
            <button
              onClick={() => {
                task.current?.abort();
                status(0);
              }}
            >
              {c.cancel}
            </button>
          </section>
        ) : view === "quiz" ? (
          <section className="question" key={step}>
            <div className="counter" aria-live="polite">
              {t("Question", "सवाल", "Sawaal") + " " + String(step + 1).padStart(2, "0") + " / 10"}
              <progress aria-label={t("Progress", "प्रगति", "Progress")} max="10" value={step + 1} />
            </div>
            {step === 1 && (
              <p className="greeting">
                <bdi>{name}</bdi> ✦
              </p>
            )}
            <h1 id="question">{c.prompts[step]}</h1>
            {step === 0 ? (
              <>
                <input
                  className="nickname"
                  aria-labelledby="question"
                  type="text"
                  autoComplete="off"
                  placeholder={t("Name or nickname", "नाम या उपनाम", "Naam ya nickname")}
                  maxLength={40}
                  value={name}
                  onChange={(e) => {
                    invalid(false);
                    update({ name: e.target.value.slice(0, 40) });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.nativeEvent.isComposing) next();
                  }}
                />
                <small>
                  {t(
                    "Your name stays in this tab and off shared images.",
                    "नाम इसी टैब में रहेगा। साझा चित्र में नहीं दिखेगा।",
                    "Naam isi tab mein rahega. Share image par nahi dikhega.",
                  )}
                </small>
              </>
            ) : (
              <div className="choices" role="group" aria-labelledby="question">
                {c.options[step].map((option, i) => (
                  <button key={i} aria-pressed={value === i} onClick={() => next(i)}>
                    <span aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                    {option}
                    {value === i && <Check size={18} />}
                  </button>
                ))}
              </div>
            )}
            {error && (
              <p role="alert">
                {step === 0
                  ? t("Enter a name or nickname.", "नाम या उपनाम लिखें।", "Naam ya nickname likhein.")
                  : t(
                      "Choose an option to continue.",
                      "आगे बढ़ने के लिए विकल्प चुनें।",
                      "Ek option chunein.",
                    )}
              </p>
            )}
            <div className="actions">
              <button
                onClick={() => {
                  invalid(false);
                  update(step ? { step: step - 1 } : { view: "home" });
                }}
              >
                <ArrowLeft />
                {c.back}
              </button>
              {(!step || value !== undefined) && (
                <button className="primary" onClick={() => next()}>
                  {step === 9 ? c.reveal : t("Next", "आगे", "Aage")} <ArrowRight />
                </button>
              )}
            </div>
            {step === 0 && (
              <>
                <label className="save">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => (e.target.checked ? save(true) : forget())}
                  />
                  {storage}
                </label>
                <label className="save">
                  <input
                    type="checkbox"
                    checked={local}
                    onChange={(e) => update({ local: e.target.checked })}
                  />
                  {t(
                    "Stay on this device for all results.",
                    "सभी नतीजे इसी डिवाइस पर बनाएँ।",
                    "Saare results isi device par banaayein.",
                  )}
                </label>
              </>
            )}
          </section>
        ) : result && active ? (
          <Results
            lang={lang}
            result={result}
            bingo={state.bingo}
            changeBingo={(bingo) => update({ bingo })}
            quiz={choices as Quiz}
            name={name}
            revealed={state.revealed}
            reveal={() => update({ revealed: true })}
            boardState={state.boardState}
            priorities={state.priorities}
            draft={state.draft}
            board={state.board}
            updateBoard={update}
            story={active.story}
            source={active.source}
            animate={animate}
            skip={() => motion(false)}
            skipLabel={skipAnim}
            restart={() => open("restart")}
            edit={() =>
              update({
                view: "quiz",
                step: 9,
                bingo: emptyBingo(),
                stories: {},
                result: undefined,
                board: undefined,
                priorities: undefined,
                draft: undefined,
                boardState: "ask",
                revealed: false,
              })
            }
          />
        ) : null}
      </main>
      <footer>
        <span>{c.disclosure}</span>
        <div>
          <button className="mobileHow" onClick={() => open("how")}>
            {c.how}
          </button>
          <button onClick={() => open("privacy")}>
            <LockKeyhole size={14} />
            {c.privacy}
          </button>
          {(!home || remember || name) && !busy && (
            <button onClick={() => open("erase")}>
              <Trash2 size={14} />
              {c.erase}
            </button>
          )}
        </div>
      </footer>
      <dialog ref={dialog} aria-labelledby="modal" onCancel={() => open(null)}>
        <button className="close" aria-label={c.cancel} onClick={() => open(null)}>
          <X />
        </button>
        <h2 id="modal">
          {panel === "how"
            ? c.how
            : panel === "privacy"
              ? c.privacy
              : panel === "restart"
                ? c.restart
                : c.erase}
        </h2>
        {panel === "how" ? (
          <p>
            {t(
              "Enter a nickname, then tap one choice per question. Use Back to change a choice. Explore an imagined story, wishes and photos, then scratch for a fictional spoiler. A vision board is optional.",
              "नाम लिखें और हर सवाल का एक जवाब चुनें। पीछे जाकर जवाब बदलें। कहानी, ख़्वाहिशों और तस्वीरों के बाद कार्ड रगड़ें। विज़न बोर्ड वैकल्पिक है।",
              "Naam likhein aur har sawaal ka ek jawaab chunein. Back se badal sakte hain. Story, wishes aur tasveeron ke baad card scratch karein. Board optional hai.",
            )}
          </p>
        ) : panel === "privacy" ? (
          <>
            <p>
              {t(
                "Your nickname stays in this tab. Unless you choose on-device results, our server processes scenario settings derived from your choices. Gemini may receive a broad focus and simulated scores for the outlook. Board photos and phrases may suggest your interests. The separate score card includes three indices. Delete session clears saved results.",
                "नाम इसी टैब में रहता है। डिवाइस मोड के बाहर सर्वर आपके चुनाव से बने काल्पनिक मान लेता है। Gemini को मुख्य विषय और अंक मिल सकते हैं। बोर्ड से आपकी पसंद का संकेत मिल सकता है। अलग कार्ड पर तीन अंक हैं। सत्र मिटाने से नतीजे हटते हैं।",
                "Naam isi tab mein rehta hai. Device mode ke baahar server ko choices se bani settings milti hain. Gemini ko broad focus aur scores mil sakte hain. Board se interests ka andaaza lag sakta hai. Alag card par teen scores hain. Session mitaane se results hatenge.",
              )}
            </p>
            <label className="save">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => (e.target.checked ? save(true) : forget())}
              />
              {storage}
            </label>
          </>
        ) : (
          <>
            <p>
              {t(
                "This clears your nickname, choices and results from this tab.",
                "इस टैब से नाम, जवाब और नतीजे मिट जाएँगे।",
                "Is tab ke naam, jawaab aur results mit jaayenge.",
              )}
            </p>
            <div className="actions">
              <button onClick={() => open(null)}>{c.cancel}</button>
              <button className="primary" onClick={reset}>
                <RotateCcw size={16} />
                {panel === "restart" ? c.restart : c.erase}
              </button>
            </div>
          </>
        )}
      </dialog>
    </div>
  );
}
