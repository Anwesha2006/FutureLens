import { useState } from "react";
import Scratch from "./scratch";
import { Stamp } from "./stationery";
import Image from "next/image";
import { ArrowRight, PencilLine } from "lucide-react";
import { copy } from "../lib/copy";
import type { Lang } from "../lib/engine";
import type { imagine } from "../lib/reveal";

type Props = {
  lang: Lang;
  details: ReturnType<typeof imagine>;
  name: string;
  revealed: boolean;
  reveal: () => void;
  edit: () => void;
  animate: boolean;
  skip: () => void;
  skipLabel: string;
};
export default function Reveal({
  lang,
  details,
  name,
  revealed,
  reveal,
  edit,
  animate,
  skip,
  skipLabel,
}: Props) {
  const { t, signed } = copy(lang);
  const { story, wishes, frames, letterToMyself, twist, label } = details;
  const stages = [
    t("First move", "पहला कदम", "Pehla kadam"),
    t("Plot twist", "नया मोड़", "Naya mod"),
    t("Fast forward", "साल के अंत में", "Saal ke end mein"),
  ];
  const [finished, finish] = useState(false);
  return (
    <>
      <section id="story">
        <div className="eyebrow">
          {t("One imagined year", "एक काल्पनिक साल", "Ek imaginary saal")} <i /> 2027
        </div>
        <h1>{t("Your 2027 Story", "आपकी 2027 की कहानी", "Aapki 2027 Story")}</h1>
        <div
          className={animate ? "prose unveil" : "prose"}
          onAnimationEnd={(event) => {
            if (event.target === event.currentTarget) finish(true);
          }}
        >
          {story.map((line, i) => (
            <div key={i}>
              <h3>
                <span>0{i + 1}</span>
                {stages[i]}
              </h3>
              <p>
                {i === 0 && (
                  <em>
                    <bdi>{name}</bdi> —{" "}
                  </em>
                )}
                {line}
              </p>
            </div>
          ))}
        </div>
        <div className="actions">
          <a href="#wishes">
            {t("See my wishes", "ख़्वाहिशें देखें", "Wishes dekhein")} <ArrowRight size={17} />
          </a>
          {animate && !finished && <button onClick={skip}>{skipLabel}</button>}
          <button onClick={edit}>
            <PencilLine size={16} />
            {t("Edit answers", "जवाब बदलें", "Jawaab badlein")}
          </button>
        </div>
      </section>
      <section id="wishes">
        <h2>{t("Your 2027 Wishes", "आपकी 2027 की ख़्वाहिशें", "Aapki 2027 Wishes")}</h2>
        <div className="wish-list">
          {wishes.map(([kind, title, detail]) => (
            <div key={kind}>
              <small>{kind}</small>
              <h3>{title}</h3>
              <p>{detail}</p>
            </div>
          ))}
        </div>
      </section>
      <section id="roll">
        <h2>{t("Your 2027 Camera Roll", "आपका 2027 कैमरा रोल", "Aapka 2027 Camera Roll")}</h2>
        <p>
          {t(
            "Four imagined moments inspired by your choices.",
            "आपके चुनाव से प्रेरित चार काल्पनिक पल।",
            "Aapki choices se inspire hue chaar imaginary moments.",
          )}
        </p>
        <div className="frames">
          {frames.map(({ src, caption }, i) => (
            <figure key={src}>
              <Image src={src} alt="" width={408} height={408} unoptimized />
              <figcaption>
                <span>0{i + 1}</span>
                {caption}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section id="letter">
        <div className="letter-paper">
          <Stamp />
          <h2>{t("Letter to myself", "ख़ुद को ख़त", "Khud ko khat")}</h2>
          <div className="letter">
            <bdi>{name}</bdi>,
            {letterToMyself.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <em>— {signed}</em>
          </div>
        </div>
      </section>
      <section id="spoiler">
        <div className="eyebrow">{t("Fictional spoiler", "काल्पनिक झलक", "Fictional spoiler")}</div>
        <h2>{label("spoiler")}</h2>
        <div className="scratch-ticket">
          <Scratch
            lang={lang}
            reveal={reveal}
            revealed={revealed}
            twist={twist}
            animate={animate}
          />
        </div>
      </section>
    </>
  );
}
