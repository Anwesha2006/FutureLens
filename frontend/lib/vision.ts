import { z } from "zod";
import { type Answers, type Lang, goals, detectTheme } from "./engine";
import { type Gender } from "./quiz";
import { L } from "./copy";

export const moods = ["linen", "noir", "bloom", "wild"] as const;
export type Mood = (typeof moods)[number];
export type Goal = (typeof goals)[number];
export const topics = [...goals, "savings", "movement", "home"] as const;
export type Topic = (typeof topics)[number];
export const photo = (mood: Mood, topic: Topic) => "/vision/" + mood + "-" + topic + ".webp";
// The subject is the photographer. No photograph is tagged as a gender.
const shots: Record<Topic, string[]> = {
  career: ["sunlit desk", "city office", "flower shop", "outdoor workspace"],
  learning: ["open book", "library", "books in bloom", "nature journal"],
  relationships: ["tea for two", "friends at dinner", "friends at a picnic", "hiking group"],
  creativity: ["pottery", "piano", "easel", "camera"],
  balance: ["reading chair", "reflection on water", "peonies", "forest path"],
  exploration: ["coastal village", "plane window", "scooter", "blue lagoon"],
  savings: ["coins on a journal", "coin stacks", "piggy bank", "savings jar"],
  movement: ["running shoe illustration", "weights", "tennis racket", "yoga illustration"],
  home: ["window seat", "city loft", "garden table", "cabin"],
};
export const sceneSchema = z.record(z.enum(topics), z.enum(moods));
export type ScenePlan = z.infer<typeof sceneSchema>;
export function imagePrompts(gender?: Gender) {
  const privateView = !gender || gender === "Prefer not to say";
  return {
    photographer: gender ?? "Prefer not to say",
    direction:
      "First-person editorial photographs. The viewer stays behind the camera. Never infer a body, appearance, partner, pronouns, colours or interests from identity. No labels or text.",
    scenes: topics.map((topic) => ({
      topic,
      options: moods.flatMap((mood, i) => {
        if (topic === "relationships" && privateView && mood !== "linen") return [];
        return [{ mood, subject: shots[topic][i] }];
      }),
    })),
  };
}
// Resolve authored or AI-directed image prompts against the same approved catalogue.
// Never use a private identity as a random seed, label, or palette selector.
export function fitScenes(photos: Photo[], gender: Gender, plan?: ScenePlan) {
  const { scenes } = imagePrompts(gender);
  const taken = new Set<string>();
  const seen = new Set<Topic>();
  return photos.map((p) => {
    const choices = scenes.find((s) => s.topic === p.topic)!.options;
    const alternate = seen.has(p.topic) && plan?.[p.topic];
    const order = [alternate, p.mood, ...moods];
    const mood = order.find(
      (m): m is Mood => !!m && choices.some((c) => c.mood === m) && !taken.has(photo(m, p.topic)),
    );
    seen.add(p.topic);
    // A second relationship tile may need a different neutral setting.
    const next = mood
      ? { mood, topic: p.topic, ...(p.picked && mood === p.mood ? { picked: true as const } : {}) }
      : (["home", "balance", "exploration"] as const)
          .flatMap((topic) => moods.map((m) => ({ mood: m, topic })))
          .find((x) => !taken.has(photo(x.mood, x.topic)))!;
    taken.add(photo(next.mood, next.topic));
    return next;
  });
}

export const photoSchema = z.strictObject({
  mood: z.enum(moods),
  topic: z.enum(topics),
  picked: z.literal(true).optional(),
});
// Only a deliberate gallery pick can put a solo photograph on a board.
export function tileSource(item: Photo) {
  if (!item.picked && item.topic === "movement") {
    if (item.mood === "wild") return "/vision/breathe.svg";
    if (item.mood === "linen") return "/vision/stride.svg";
  }
  return photo(item.mood, item.topic);
}
export type Photo = z.infer<typeof photoSchema>;
export const prioritiesSchema = z
  .array(z.enum(goals))
  .min(1)
  .max(3)
  .refine((list) => new Set(list).size === list.length);
export const boardSchema = z.strictObject({
  mood: z.enum(moods),
  photos: z
    .array(photoSchema)
    .length(8)
    .refine((items) => new Set(items.map((x) => photo(x.mood, x.topic))).size === items.length),
  layout: z.number().int().min(0).max(3),
});
export type Board = z.infer<typeof boardSchema>;

export function moodNames(lang: Lang) {
  const t = L(lang);
  return {
    linen: t("Warm linen", "सुनहरी धूप", "Dhoop"),
    noir: t("Midnight", "आधी रात", "Midnight"),
    bloom: t("Rosewater", "गुलाबी शाम", "Gulabi"),
    wild: t("Evergreen", "हरियाली", "Hariyaali"),
  };
}

// An optional goal can influence the imagery, but no note or excerpt enters a board.
function noteTopics(note: string) {
  const matches: Topic[] = [];
  if (/\b(sav\w*|invest\w*|financ\w*|money|budget\w*|paise|bachat)\b|बचत|पैस|निवेश/iu.test(note))
    matches.push("savings");
  if (
    /\b(fit\w*|health\w*|marathon|gym|sport\w*|tennis|run\w*|yoga|exercise)\b|योग|दौड़|सेहत/iu.test(
      note,
    )
  )
    matches.push("movement");
  if (/\b(house|home|apartment|ghar|flat)\b|घर/iu.test(note)) matches.push("home");
  if (/piano|pottery|ceramic|photo|camera|चित्र|फ़ोटो/iu.test(note)) matches.push("creativity");
  const theme = detectTheme(note);
  if (theme) matches.push(theme);
  return matches;
}

const related: Record<Goal, Topic[]> = {
  career: ["savings", "learning", "home"],
  learning: ["creativity", "career", "exploration"],
  creativity: ["learning", "home", "exploration"],
  exploration: ["movement", "creativity", "relationships"],
  balance: ["movement", "home", "relationships"],
  relationships: ["home", "exploration", "balance"],
};

export function compose(
  a: Answers,
  priorities: Goal[],
  mood: Mood,
  note: string | Topic[],
  variation = 0,
  gender?: Gender,
  plan?: ScenePlan,
): Board {
  const [first] = prioritiesSchema.parse(priorities);
  const stage = {
    student: "learning",
    working: "career",
    exploring: "exploration",
    other: first,
    private: first,
  } as const;
  const accents: Topic[] = [
    ...(typeof note === "string" ? noteTopics(note) : note),
    stage[a.stage],
    ...((a.restoration ?? 3) < 3 ? ["balance" as const] : []),
    ...((a.organization ?? 3) >= 4 ? ["savings" as const] : []),
    ...((a.connection ?? 3) >= 4 ? ["relationships" as const] : []),
    ...(a.learning >= 4 ? ["learning" as const] : []),
    ...(a.initiative >= 4 ? ["exploration" as const] : []),
  ];
  // Reserve the largest prints for explicit priorities. Fill with stage, habits
  // and related subjects, then echo the priorities with different photographs.
  const pool = [...new Set([...priorities, ...accents, ...related[first], ...topics])];
  const sequence = [first, pool[1], pool[3], pool[4], pool[2], first, pool[1], pool[2]];
  let seed = 2027 + variation;
  for (const char of JSON.stringify([a, priorities, accents])) {
    seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  }
  const companions: Record<Mood, Mood[]> = {
    linen: ["bloom", "wild", "noir"],
    noir: ["linen", "wild"],
    bloom: ["linen", "wild"],
    wild: ["linen", "bloom"],
  };
  // Use the closest specific scene when the goal names an activity.
  const scenes: [RegExp, Topic, Mood][] = [
    [/piano|music|संगीत/iu, "creativity", "noir"],
    [/paint|चित्र/iu, "creativity", "bloom"],
    [/ceramic|pottery/iu, "creativity", "linen"],
    [/photo|camera|फ़ोटो/iu, "creativity", "wild"],
    [/yoga|योग/iu, "movement", "wild"],
    [/run|marathon|दौड़/iu, "movement", "linen"],
    [/gym|weights/iu, "movement", "noir"],
    [/tennis/iu, "movement", "bloom"],
  ];
  const used = new Set<Topic>();
  const photos = sequence.map((topic, i) => {
    const choices = companions[mood];
    const match = scenes.find(
      ([pattern, kind]) => topic === kind && typeof note === "string" && pattern.test(note),
    )?.[2];
    const alternate =
      match && match !== mood ? match : choices[((seed >>> 3) + i) % choices.length];
    const variant = used.has(topic) ? alternate : (i === 2 || i === 3) && match ? match : mood;
    used.add(topic);
    return { topic, mood: variant };
  });
  return { mood, photos: fitScenes(photos, gender ?? "Prefer not to say", plan), layout: seed % 4 };
}

// Only authored strings cross the boundary into the PNG renderer.
export function boardWords(lang: Lang, priorities: Goal[], steady: boolean) {
  const t = L(lang);
  const [main, next, last] = priorities;
  const line = (en: string, hi: string, mix: string) => t(en, hi, mix).split("|");
  const themes = steady
    ? line(
        "Quiet ambition|Ever curious|Deeper roots|In full colour|A softer rhythm|Further afield",
        "ऊँची उड़ान|नई समझ|गहरे रिश्ते|रंगों की दुनिया|सुकून भरी लय|नए क्षितिज",
        "Oonchi udaan|Nayi samajh|Gehre rishte|Rang hi rang|Sukoon ki lay|Naye raaste",
      )
    : line(
        "First moves|Open pages|Closer together|Room to play|Slow mornings|New horizons",
        "पहला कदम|खुले पन्ने|और करीब|नई कल्पना|सुकून भरी सुबह|नई दिशाएँ",
        "Pehla kadam|Khule panne|Aur kareeb|Nayi kalpana|Dheemi subah|Nayi disha",
      );
  const affirm = line(
    "My work has a voice.|I can be a beginner.|I make time for my people.|My ideas deserve daylight.|I have time to breathe.|I belong on unfamiliar roads.",
    "मेरे काम की अपनी पहचान है।|हर दिन सीखने का मौका है।|अपनों के लिए मेरे पास वक़्त है।|मेरी कल्पना को पंख मिले हैं।|मेरे पास फ़ुर्सत है।|अनजान राहें भी मेरी हैं।",
    "Mere kaam ki pehchaan hai.|Har din kuch naya seekhun.|Apnon ke liye waqt hai.|Meri soch ko pankh mile.|Mere paas fursat hai.|Anjaan raahein bhi meri hain.",
  );
  const action = line(
    "Pitch the idea|Ask one more question|Make the call|Make something messy|Leave space|Take the scenic route",
    "बात रखो|एक और सवाल पूछो|फ़ोन करो|कुछ नया बनाओ|थोड़ा ठहरो|लंबी राह चुनो",
    "Baat rakho|Ek aur sawaal|Call karo|Kuch naya banao|Thoda thehro|Lambi raah chuno",
  );
  const reminder = line(
    "I choose my next step.|I learn at my own pace.|I am loved as I am.|I trust my hands.|Rest is mine to take.|I can change direction.",
    "अगला कदम मेरा है।|मेरी अपनी रफ़्तार है।|मुझे प्यार मिलता है।|मुझे अपने हुनर पर भरोसा है।|आराम मेरा हक़ है।|दिशा बदलना मेरे हाथ में है।",
    "Agla kadam mera hai.|Meri apni raftaar hai.|Mujhe pyaar milta hai.|Apne hunar par bharosa hai.|Aaram mera haq hai.|Raaste badal sakte hain.",
  );
  return {
    theme: themes[goals.indexOf(main)],
    affirmation: affirm[goals.indexOf(next ?? main)],
    phrase: action[goals.indexOf(last ?? next ?? main)],
    reminder: reminder[goals.indexOf(main)],
  };
}
