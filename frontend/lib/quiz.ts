import { z } from "zod";
import type { Answers, Feature } from "./engine";
import type { Topic, Mood } from "./vision";

export const genderChoices = [
  "Male",
  "Female",
  "Non-binary",
  "Another identity",
  "Prefer not to say",
] as const;
export type Gender = (typeof genderChoices)[number];

// Positions refer to the fixed order of the five options in the questionnaire.
const pick = z.number().int().min(0).max(4);
export const nickname = z
  .string()
  .trim()
  .min(1)
  .max(40)
  .regex(/[^\p{C}\s]/u);
export const quizSchema = z.strictObject({
  gender: pick,
  stage: pick,
  unfinished: pick,
  wish: pick,
  blocker: pick,
  release: pick,
  response: pick,
  identity: pick,
  spoiler: pick,
});
export type Quiz = z.infer<typeof quizSchema>;
export const fields = quizSchema.keyof().options;
export const wishTopics: Topic[] = ["career", "savings", "relationships", "balance", "exploration"];
export const goalTopics: Topic[] = ["career", "relationships", "savings", "balance", "creativity"];
export const identityTopics: Topic[] = [
  "career",
  "creativity",
  "balance",
  "exploration",
  "movement",
];
export const stageTopics: Topic[] = ["learning", "career", "career", "home", "exploration"];
export const wishMood: Mood[] = ["noir", "linen", "bloom", "linen", "wild"];

// Model inputs are fictional scenario settings. Each starts at the midpoint
// and gets one point when the selected focus calls for that kind of practice.
// The stage and nickname play no part in the numerical assumptions.
export function assumptions(q: Quiz): Record<Feature, keyof Quiz | null> {
  return {
    reflection: q.response === 4 ? "response" : null,
    clarity: q.blocker === 4 ? "blocker" : q.identity === 0 ? "identity" : null,
    learning: q.unfinished === 0 || q.unfinished === 4 ? "unfinished" : null,
    consistency: q.identity === 4 ? "identity" : q.blocker === 1 ? "blocker" : null,
    adaptability: q.response === 2 ? "response" : q.identity === 3 ? "identity" : null,
    initiative: q.response === 0 ? "response" : q.wish === 0 || q.wish === 4 ? "wish" : null,
    support: q.response === 3 ? "response" : null,
    connection: q.wish === 2 ? "wish" : q.unfinished === 1 ? "unfinished" : null,
    organization: q.wish === 1 ? "wish" : q.unfinished === 2 ? "unfinished" : null,
    restoration:
      q.wish === 3 ? "wish" : q.release === 2 ? "release" : q.response === 4 ? "response" : null,
  };
}
export function scenarioInputs(q: Quiz): Answers {
  const features = Object.fromEntries(
    Object.entries(assumptions(q)).map(([k, reason]) => [k, reason ? 4 : 3]),
  ) as Record<Feature, number>;
  return {
    ...features,
    stage: (["student", "working", "working", "other", "exploring"] as const)[q.stage],
    aspiration: (["career", "learning", "relationships", "balance", "exploration"] as const)[
      q.wish
    ],
  };
}

export function boardContext(q: Quiz) {
  return [
    wishTopics[q.wish],
    goalTopics[q.unfinished],
    stageTopics[q.stage],
    identityTopics[q.identity],
  ];
}
