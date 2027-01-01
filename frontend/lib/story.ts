import { z } from "zod";
import {
  dimensions,
  goals,
  Lang,
  languages,
  indexSchema,
  byDimension,
  featureNames,
  answersSchema,
  stages,
  Answers,
  Indices,
  detectTheme,
} from "./engine";
import { genderChoices, quizSchema, type Quiz } from "./quiz";
import { sceneSchema } from "./vision";
import { L } from "./copy";

export const briefSchema = z
  .strictObject({
    lang: z.enum(languages),
    profile: z.enum(goals),
    theme: z.enum(goals).nullable(),
    stage: z.enum(stages),
    reflective: z.enum(["mixed", "content"]),
    steady: z.boolean(),
    indices: indexSchema,
    consent: z.boolean(),
    text: z.string().max(500).optional(),
    gender: z.enum(genderChoices).optional(),
    inspiration: quizSchema.omit({ gender: true }).optional(),
  })
  .refine((v) => v.consent || !v.text);
export type Brief = z.infer<typeof briefSchema>;
export function brief(
  lang: Lang,
  a: Answers,
  indices: Indices,
  text: string,
  consent = false,
  quiz?: Quiz,
): Brief {
  const context = quiz
    ? {
        gender: genderChoices[quiz.gender],
        inspiration: quizSchema.omit({ gender: true }).strip().parse(quiz),
      }
    : {};
  return {
    ...context,
    lang,
    profile: a.aspiration,
    theme: detectTheme(text),
    stage: a.stage,
    reflective: a.reflection > 3 ? "content" : "mixed",
    steady: a.consistency >= 4,
    indices,
    consent,
    ...(consent ? { text } : {}),
  };
}
const prose = z
  .string()
  .trim()
  .min(3)
  .max(180)
  .regex(/^[^<>\d०-९]*$/u);
const sceneText = z
  .string()
  .trim()
  .min(35)
  .max(380)
  .regex(/^[^<>\d०-९]*$/u);
export const editionSchema = z
  .strictObject({
    opening: sceneText,
    turn: sceneText,
    ending: sceneText,
    stats: z.array(prose.max(42)).length(5),
    possibilities: z.array(prose.max(125)).length(6),
    scenes: sceneSchema,
  })
  .refine(({ opening, turn, ending }) => {
    const count = [opening, turn, ending].join(" ").split(/\s+/u).length;
    return count >= 100 && count <= 160;
  });
export const storySchema = z.strictObject({
  edition: editionSchema.optional(),
  dimensions: z
    .array(z.strictObject({ id: z.enum(dimensions), reflection: prose }))
    .length(6)
    .refine((rows) => rows.every((r, i) => r.id === dimensions[i])),
  monthlyThemes: z.array(z.strictObject({ theme: prose.max(55), prompt: prose })).length(12),
});
export type Story = z.infer<typeof storySchema>;
export const responseSchema = z.strictObject({
  source: z.enum(["gemini", "template"]),
  story: storySchema,
});
export const reasons = byDimension((d) =>
  featureNames(d).map((k) => answersSchema.keyof().parse(k)),
);

const focus = [
  [
    "The courage to begin",
    "शुरुआत की हिम्मत",
    "Shuru karne ki himmat",
    "send someone a small sample of work you care about",
    "किसी को अपने पसंदीदा काम की एक छोटी सी झलक दिखाओ",
    "kisi ko apne pasand ke kaam ka ek chhota sample dikhao",
  ],
  [
    "A year of curiosity",
    "जिज्ञासा का साल",
    "Sawaalon ka saal",
    "teach a friend something you have just learned",
    "जो अभी सीखा है वह किसी दोस्त को सिखाओ",
    "abhi jo seekha hai woh kisi dost ko sikhao",
  ],
  [
    "Closer than before",
    "थोड़ी और नज़दीकियाँ",
    "Thoda aur kareeb",
    "call someone just to hear the long version of their day",
    "किसी को फ़ोन करो और तसल्ली से उनके दिन की कहानी सुनो",
    "kisi ko phone karo aur aaraam se unke din ki kahaani suno",
  ],
  [
    "Making room for wonder",
    "कल्पना के लिए जगह",
    "Khayalon ke liye jagah",
    "make a deliberately messy first draft and keep it",
    "एक कच्चा सा पहला मसौदा बनाओ और उसे संभाल कर रखो",
    "ek rough sa draft banao aur use sambhaal kar rakho",
  ],
  [
    "A gentler rhythm",
    "सुकून की लय",
    "Sukoon ki lay",
    "leave an evening empty and see what you drift towards",
    "एक शाम खाली रखो और देखो मन कहाँ जाता है",
    "ek shaam khaali rakho aur dekho dil kya chahta hai",
  ],
  [
    "Beyond the familiar",
    "जानी राह से आगे",
    "Pehchaani raahon se aage",
    "walk a different route and notice what makes you stop",
    "एक नए रास्ते पर चलो और देखो कहाँ कदम रुकते हैं",
    "naye raaste par chalo aur dekho kahaan kadam rukte hain",
  ],
];
export function yearTitle(lang: Lang, goal: Answers["aspiration"]) {
  const f = focus[goals.indexOf(goal)];
  return L(lang)(f[0], f[1], f[2]);
}
export function template(b: Brief): Story {
  const t = L(b.lang);
  const action = (goal: Brief["profile"]) => {
    const f = focus[goals.indexOf(goal)];
    return t(f[3], f[4], f[5]);
  };
  const first =
    b.profile === "learning" && b.indices.financial_organization >= 66
      ? t("give a savings goal a name", "बचत के लक्ष्य को नाम दें", "bachat ke goal ko naam dein")
      : action(b.profile);
  const second = action(
    b.theme && b.theme !== b.profile ? b.theme : goals[(goals.indexOf(b.profile) + 3) % 6],
  );
  const prompts = t(
    "Try a skill on a tiny project.|Pick a next step you can describe in one line.|Choose a quiet day to review expenses.|Ask someone what made them smile today.|Protect an hour for an old hobby.|Visit a place nearby for the first time.",
    "किसी छोटे काम में नया हुनर आज़माएँ।|अगला कदम एक पंक्ति में लिखें।|खर्च देखने के लिए एक शांत दिन चुनें।|किसी से पूछें कि आज हँसी कब आई।|पुराने शौक को एक घंटा दें।|आसपास किसी नई जगह जाएँ।",
    "Chhote project par naya skill try karein.|Agla step ek line mein likhein.|Kharch dekhne ke liye ek din chunein.|Kisi se poochhein ki aaj kab hansi aayi.|Puraane shauk ko ek ghanta dein.|Paas ki kisi nayi jagah jaayein.",
  ).split("|");
  const calendar = t(
    "First light|Practice|Company|Little rituals|Room to breathe|Halfway|A different view|Play|Letting go|Gratitude|Keepers|Looking back",
    "पहली किरण|अभ्यास|साथ|छोटी रस्में|थोड़ा ठहराव|आधा रास्ता|नया नज़रिया|खेल|जाने देना|आभार|जो साथ रहे|पीछे मुड़कर",
    "Pehli kiran|Practice|Saath|Chhoti rasmein|Thoda break|Aadha safar|Naya nazariya|Masti|Jaane dena|Shukriya|Jo saath rahe|Mud kar dekho",
  ).split("|");
  const actions = t(
    `This month, ${first}.|Practise for a few minutes before breakfast.|Invite someone to join you for a walk.|Attach one habit to your morning tea.|Clear an evening on your calendar.|Read an old note. What has changed?|This month, ${second}.|Make something you never have to show anyone.|Cross one unnecessary task off your list.|Send a specific thank you to a friend.|Write down a ritual worth keeping.|Write your next letter. What surprised you?`,
    `इस महीने ${first}।|नाश्ते से पहले थोड़ी देर अभ्यास करें।|किसी को साथ टहलने बुलाएँ।|सुबह की चाय के साथ एक आदत जोड़ें।|एक शाम खाली रखें।|पुराना नोट पढ़ें। क्या बदला है?|इस महीने ${second}।|कुछ ऐसा बनाएँ जो सिर्फ़ आपका हो।|सूची से एक ग़ैरज़रूरी काम हटाएँ।|दोस्त को किसी ख़ास बात के लिए धन्यवाद दें।|एक पसंदीदा आदत लिखें।|अगला ख़त लिखें। किस बात ने चौंकाया?`,
    `Is mahine ${first}.|Breakfast se pehle thodi practice karein.|Kisi ko walk par bulaayein.|Chai ke saath ek habit jodein.|Ek shaam khaali rakhein.|Puraana note padhein. Kya badla?|Is mahine ${second}.|Kuch sirf apne liye banaayein.|List se ek extra kaam hataayein.|Dost ko kisi khaas baat ke liye thanks bolein.|Ek habit likhein jo rakhni hai.|Agla khat likhein. Kya surprise mila?`,
  ).split("|");
  return {
    dimensions: dimensions.map((id, i) => ({ id, reflection: prompts[i] })),
    monthlyThemes: calendar.map((theme, i) => ({ theme, prompt: actions[i] })),
  };
}
