import { useState } from "react";
import {
  RotateCcw,
  ArrowDown,
  Plus,
  Compass,
  BookOpen,
  Target,
  Wallet,
  Heart,
  Moon,
} from "lucide-react";
import {
  Answers,
  dimensions,
  Habits,
  habits,
  Lang,
  Result,
  score,
  weights,
  Feature,
  goals,
} from "../lib/engine";
import { copy } from "../lib/copy";
import { Story } from "../lib/story";
import Keepsake from "./share";

type Props = {
  lang: Lang;
  result: Result;
  answers: Answers;
  story: Story;
  source: string;
  animate: boolean;
  skip: () => void;
  skipLabel: string;
  restart: () => void;
};
const icons = [BookOpen, Target, Wallet, Heart, Moon, Compass];
export default function Results({
  lang,
  result,
  answers,
  story,
  source,
  animate,
  skip,
  skipLabel,
  restart,
}: Props) {
  const c = copy(lang),
    { t } = c;
  const [values, set] = useState<Habits>(result.scenarios[0].habits);
  const indices = score({ ...answers, ...values }, result.indices);
  const [current, select] = useState<number | null>(0);
  const [finished, done] = useState(false);
  return (
    <article>
      <section className="paper">
        <div className="eyebrow">
          <i />
          {c.date}
          <i />
        </div>
        <h1>{story.title}</h1>
        {animate && !finished && (
          <button className="skip" onClick={skip}>
            {skipLabel}
          </button>
        )}
        <div className={animate ? "letter unveil" : "letter"} onAnimationEnd={() => done(true)}>
          <em>{c.forYou}</em>
          {story.letter.split(/\n+/).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <p>{story.closing}</p>
          <em>{c.signed}</em>
        </div>
        <small>
          {source === "gemini"
            ? t("Imagined with Gemini", "Gemini की कल्पना", "Gemini se likha")
            : t("Personalized template", "निजी साँचे से तैयार", "Personalized template")}{" "}
          · {c.disclosure}
        </small>
        <div className="actions">
          <a href="#outlook">
            {t("Your outlook", "आपकी झलक", "Aapki jhalak")}
            <ArrowDown size={17} />
          </a>
          <a className="primary" href="#keepsake">
            {c.share}
          </a>
        </div>
      </section>
      <section id="outlook">
        <div className="eyebrow">
          01 <i />
          {c.labels[goals.indexOf(result.profile)]}
        </div>
        <h2>{t("Six sides of your year", "साल के छह पहलू", "Saal ke chhe pehlu")}</h2>
        <p>
          {t(
            "These hypothetical indices run from zero to a hundred. They reflect your answers, never the odds of an event. Open a calculation to see each input and its weight.",
            "ये काल्पनिक अंक शून्य से सौ तक आपके जवाबों की झलक हैं। ये किसी घटना की संभावना नहीं हैं। हर जवाब का भार नीचे देखें।",
            "Ye zero se hundred tak ke imaginary scores hain. Ye jawaab dikhaate hain, kisi event ke chances nahi. Har jawaab ka weight neeche dekhein.",
          )}
        </p>
        <div className="dimensions">
          {dimensions.map((d, i) => {
            const Icon = icons[i];
            return (
              <div key={d}>
                <Icon size={22} />
                <strong>{result.indices[d]}</strong>
                <h3>{c.dim[i]}</h3>
                <p>{story.dimensions[i].reflection}</p>
                <details>
                  <summary>{t("How it’s calculated", "गणना देखें", "Hisaab dekhein")}</summary>
                  {(result.explanations[d] as Feature[]).map((k) => (
                    <div className="reason" key={k}>
                      {c.names[k]}
                      <span>
                        {answers[k] ?? t("Skipped → 3", "छोड़ा → 3", "Skip → 3")}/5 ·{" "}
                        {Object.entries(weights[d]).find(([key]) => key === k)?.[1]}%
                      </span>
                    </div>
                  ))}
                  <small>
                    {t(
                      "Map each rating from 1–5 to 0–100, then take the weighted average. Skips use the midpoint.",
                      "1–5 को 0–100 में बदलकर भार के अनुसार औसत लेते हैं। छोड़े जवाब बीच में रहते हैं।",
                      "1–5 ko 0–100 mein badal kar weighted average lete hain. Skip beech mein rehta hai.",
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
        <div className="paths">
          {result.scenarios.map((p, i) => (
            <button
              key={p.id}
              aria-pressed={habits.every((k) => values[k] === p.habits[k]) && values === p.habits}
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
      <Keepsake key={lang} lang={lang} indices={result.indices} profile={result.profile} />
      <button className="restart" onClick={restart}>
        <RotateCcw size={17} />
        {c.restart}
      </button>
    </article>
  );
}
