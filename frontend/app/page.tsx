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
  MailOpen,
  Trash2,
  RotateCcw,
} from "lucide-react";
import { z } from "zod";
import {
  languages,
  Lang,
  questions,
  answersSchema,
  Answers,
  Result,
  scenarioSchema,
  simulate,
} from "../lib/engine";
import { copy } from "../lib/copy";
import { brief, responseSchema, template } from "../lib/story";
import Results from "./results";

const key = "futurelens-v1";
const session = z.strictObject({
  lang: z.enum(languages),
  answers: answersSchema.partial(),
  step: z.number().int().min(0).max(12),
  view: z.enum(["home", "quiz", "result"]),
  result: scenarioSchema.optional(),
  stories: z.partialRecord(z.enum(languages), responseSchema),
});
type Session = z.infer<typeof session>;
const initial: Session = { lang: "en", step: 0, view: "home", answers: {}, stories: {} };
function restore(): Session {
  try {
    const data = session.parse(JSON.parse(sessionStorage.getItem(key) || "null"));
    if (data.view === "result" && (!data.result || !data.stories[data.lang])) return initial;
    if (data.result) answersSchema.parse(data.answers);
    if (questions.slice(0, data.step).some((q) => data.answers[q] === undefined)) return initial;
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
  const [text, write] = useState("");
  const [consent, allow] = useState(false);
  const [local, setLocal] = useState(false);
  const [busy, status] = useState(0);
  const [animate, motion] = useState(false);
  const [panel, open] = useState<"privacy" | "how" | "erase" | "restart" | null>(null);
  const [error, invalid] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const task = useRef<AbortController | null>(null);
  const main = useRef<HTMLElement>(null);
  const { lang, step, answers, view, result, stories } = state;
  const c = copy(lang),
    { t } = c;
  const home = view === "home",
    q = questions[step],
    value = q ? answers[q] : undefined;
  const update = (patch: Partial<Session>) => setState((prev) => ({ ...prev, ...patch }));
  useEffect(() => {
    queueMicrotask(() => {
      const data = restore();
      if (data !== initial) {
        setState(data);
        save(true);
      }
    });
    return () => task.current?.abort();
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
    write("");
    allow(false);
    invalid(false);
    setLocal(false);
    motion(false);
    setState(panel === "restart" ? { ...initial, lang, view: "quiz" } : initial);
    open(null);
  }
  function choose(v: string | number | null) {
    invalid(false);
    update({ answers: { ...answers, [q]: v }, result: undefined, stories: {} });
  }
  function switchLanguage(next: Lang) {
    if (view === "result" && result && !stories[next]) {
      const story = template(brief(next, answersSchema.parse(answers), result.indices, text));
      update({ lang: next, stories: { ...stories, [next]: { source: "template", story } } });
    } else update({ lang: next });
  }
  async function reveal() {
    const validated = answersSchema.safeParse(answers);
    if (!validated.success) {
      update({
        step: Math.max(
          0,
          questions.findIndex((k) => k === validated.error.issues[0].path[0]),
        ),
      });
      invalid(true);
      return;
    }
    const a = validated.data;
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
    const summary = brief(lang, a, outcome.indices, text, consent && ai);
    let narrative: z.infer<typeof responseSchema> = {
      source: "template",
      story: template(summary),
    };
    if (ai)
      try {
        narrative = responseSchema.parse(await request("narrative", summary, signal, 13500));
      } catch {
        /* Keep the local letter. */
      }
    if (signal.aborted) return;
    update({ view: "result", result: outcome, stories: { [lang]: narrative } });
    status(0);
    task.current = null;
  }
  function next() {
    if (step === 12) {
      void reveal();
      return;
    }
    if (value === undefined) {
      invalid(true);
      return;
    }
    update({ step: step + 1 });
    invalid(false);
  }
  const active = stories[lang];
  const label = t("Language", "भाषा", "Bhasha");
  const skipAnim = t("Skip animation", "एनिमेशन छोड़ें", "Animation skip karein");
  const storage = t(
    "Save progress in this tab until it closes. Your optional note stays out of storage.",
    "टैब बंद होने तक प्रगति सहेजें। अतिरिक्त नोट सहेजा नहीं जाएगा।",
    "Tab band hone tak progress save karein. Personal note save nahi hoga.",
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
                ? t("Return to my letter", "मेरा ख़त देखें", "Mera khat dekhein")
                : Object.keys(answers).length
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
            <div className={animate ? "orbit" : "still"}>
              <MailOpen size={38} />
            </div>
            <h1 role="status">
              {busy === 1
                ? t("Exploring your paths…", "संभावनाएँ देख रहे हैं…", "Raaste dekh rahe hain…")
                : t("Writing your letter…", "ख़त लिख रहे हैं…", "Khat likh rahe hain…")}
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
              {step === 12
                ? t("Optional reflection", "वैकल्पिक विचार", "Optional note")
                : t("Question", "सवाल", "Sawaal") +
                  " " +
                  String(step + 1).padStart(2, "0") +
                  " / 12"}
              <progress
                aria-label={t("Progress", "प्रगति", "Progress")}
                max="12"
                value={Math.min(step + 1, 12)}
              />
            </div>
            <h1 id="question">{c.prompts[step]}</h1>
            {step === 12 ? (
              <div className="note">
                <p>
                  {t(
                    "Leave out names and contact details. Only broad themes are matched locally.",
                    "नाम और संपर्क विवरण न लिखें। यहाँ सिर्फ़ मुख्य विषय पहचाने जाते हैं।",
                    "Naam aur contact details na likhein. Yahin sirf broad themes match hote hain.",
                  )}
                </p>
                <textarea
                  aria-labelledby="question"
                  value={text}
                  maxLength={500}
                  onChange={(e) => write(e.target.value.slice(0, 500))}
                />
                <small>{text.length} / 500</small>
                <label>
                  <input
                    type="checkbox"
                    checked={local}
                    onChange={(e) => {
                      setLocal(e.target.checked);
                      allow(false);
                    }}
                  />
                  {t(
                    "Stay on this device and use a local letter.",
                    "इसी डिवाइस पर ख़त तैयार करें।",
                    "Isi device par khat banaayein.",
                  )}
                </label>
                {!local && (
                  <p>
                    {t(
                      "Otherwise your ratings go to our server. Gemini may write from the summary and broad theme.",
                      "अन्यथा अंक सर्वर पर जाएँगे। Gemini सारांश और विषय से ख़त लिख सकता है।",
                      "Warna ratings server par jaayengi. Gemini summary aur theme se likh sakta hai.",
                    )}
                  </p>
                )}
                {text.trim() && !local && (
                  <label>
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => allow(e.target.checked)}
                    />
                    {t(
                      "Also send my note to Gemini if available.",
                      "उपलब्ध होने पर मेरा नोट भी Gemini को भेजें।",
                      "Agar available ho toh mera note bhi Gemini ko bhejein.",
                    )}
                  </label>
                )}
              </div>
            ) : (
              <div
                className={"choices " + (step === 0 || step === 11 ? "categories" : "")}
                role="radiogroup"
                aria-labelledby="question"
              >
                {c.options[step].map((option, i) => {
                  const v = c.values[step][i];
                  return (
                    <label key={i} className={value === v ? "picked" : ""}>
                      <input
                        type="radio"
                        name="answer"
                        checked={value === v}
                        onChange={() => choose(v)}
                      />
                      <span>{step === 0 || step === 11 ? String.fromCharCode(65 + i) : i + 1}</span>
                      {option}
                      {value === v && <Check size={18} />}
                    </label>
                  );
                })}
                {step >= 7 && step <= 10 && (
                  <label className={value === null ? "picked" : ""}>
                    <input
                      type="radio"
                      name="answer"
                      checked={value === null}
                      onChange={() => choose(null)}
                    />
                    <span>–</span>
                    {step === 9 ? t("Not applicable", "लागू नहीं", "Laagu nahi") : c.skip}
                    {value === null && <Check size={18} />}
                  </label>
                )}
              </div>
            )}
            {error && (
              <p role="alert">
                {t(
                  "Choose an option to continue.",
                  "आगे बढ़ने के लिए विकल्प चुनें।",
                  "Aage badhne ke liye option chunein.",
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
              <button className="primary" onClick={next}>
                {step === 12 ? c.reveal : t("Next", "आगे", "Aage")}
                <ArrowRight />
              </button>
            </div>
            {step === 0 && (
              <label className="save">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => (e.target.checked ? save(true) : forget())}
                />
                {storage}
              </label>
            )}
          </section>
        ) : result && active ? (
          <Results
            lang={lang}
            result={result}
            answers={answers as Answers}
            story={active.story}
            source={active.source}
            animate={animate}
            skip={() => motion(false)}
            skipLabel={skipAnim}
            restart={() => open("restart")}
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
          {(!home || remember || Object.keys(answers).length > 0) && !busy && (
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
              "Choose twelve answers and add a thought if you like. Read one possible year in a letter, then change three habits to explore different paths. Scores illustrate weighted answers. They cannot tell you what will happen.",
              "बारह सवालों के जवाब दें और चाहें तो एक विचार लिखें। ख़त में एक संभव साल पढ़ें और तीन आदतें बदलकर अलग रास्ते देखें। अंक जवाबों से बनते हैं। ये भविष्य नहीं बताते।",
              "Baarah jawaab dein aur chahein toh ek note likhein. Khat mein ek possible saal dekhein. Teen habits badal kar aur raaste dekhein. Scores jawaabon se bante hain, future nahi bataate.",
            )}
          </p>
        ) : panel === "privacy" ? (
          <>
            <p>
              {t(
                "No account or tracking. With your permission this tab remembers answers and letters until closed. Your note is held in memory only. By default our server processes the quiz and may send scores, broad themes and factor names to Gemini. Sending the note requires separate consent. A generated letter may reflect it. Choose on-device mode before opening the letter to keep everything local. Sharing uses a fixed theme and three indices only.",
                "कोई खाता या ट्रैकिंग नहीं। अनुमति पर टैब बंद होने तक जवाब और ख़त सहेजे जाते हैं। नोट सिर्फ़ मेमोरी में रहता है। सर्वर जवाबों पर काम करता है और अंक, विषय और कारकों के नाम Gemini को भेज सकता है। नोट के लिए अलग अनुमति चाहिए। ख़त में इसकी झलक हो सकती है। सब निजी रखने के लिए डिवाइस पर ख़त बनाएँ। सिर्फ़ तय विषय और तीन अंक साझा होते हैं।",
                "Koi tracking nahi. Permission par tab band hone tak answers aur khat save hote hain. Note sirf memory mein rehta hai. Server quiz process karke scores, themes aur factors Gemini ko bhej sakta hai. Note ke liye alag permission chahiye. Khat mein uski jhalak ho sakti hai. Sab local rakhne ke liye device mode chunein. Sirf fixed theme aur teen scores share hote hain.",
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
                "This clears all answers and letters from this tab.",
                "इस टैब से सारे जवाब और ख़त मिट जाएँगे।",
                "Is tab ke saare jawaab aur khat mit jaayenge.",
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
