import { Check } from "lucide-react";
import { copy } from "../lib/copy";
import { goals, type Lang } from "../lib/engine";
import { type Goal, type Mood, moods, moodNames, photo } from "../lib/vision";

export function PriorityPicker({
  lang,
  value,
  change,
}: {
  lang: Lang;
  value: Goal[];
  change: (goals: Goal[]) => void;
}) {
  const { labels, t } = copy(lang);
  const samples: Mood[] = ["noir", "linen", "wild", "bloom", "linen", "wild"];
  return (
    <>
      <p aria-live="polite">
        {value.length} / 3 ·{" "}
        {t(
          "Choose up to three themes. Your first sets the tone.",
          "तीन तक चुनें। पहला चुनाव बोर्ड का मुख्य विषय है।",
          "Teen tak chunein. Pehli choice board ka main focus hai.",
        )}
      </p>
      <div className="priorities" role="group" aria-labelledby="theme-title">
        {goals.map((goal, i) => {
          const rank = value.indexOf(goal);
          return (
            <button
              key={goal}
              aria-pressed={rank >= 0}
              disabled={rank < 0 && value.length === 3}
              style={{ backgroundImage: "url(" + photo(samples[i], goal) + ")" }}
              onClick={() => change(rank < 0 ? [...value, goal] : value.filter((v) => v !== goal))}
            >
              <span>{labels[i]}</span>
              {rank >= 0 && <b>{rank + 1}</b>}
            </button>
          );
        })}
      </div>
    </>
  );
}

export function MoodPicker({
  lang,
  value,
  change,
}: {
  lang: Lang;
  value?: Mood;
  change: (mood: Mood) => void;
}) {
  const names = moodNames(lang);
  return (
    <div className="moods" role="group" aria-label={copy(lang).t("Aesthetic", "अंदाज़", "Style")}>
      {moods.map((mood) => (
        <button key={mood} onClick={() => change(mood)} aria-pressed={mood === value}>
          <span>
            {(["balance", "home", "exploration"] as const).map((topic) => (
              <i key={topic} style={{ backgroundImage: "url(" + photo(mood, topic) + ")" }} />
            ))}
          </span>
          {names[mood]}
          {mood === value && (
            <b>
              <Check size={16} />
            </b>
          )}
        </button>
      ))}
    </div>
  );
}
