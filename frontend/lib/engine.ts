import { z } from "zod";

export const languages = ["en", "hi", "mix"] as const;
export type Lang = (typeof languages)[number];
export const stages = ["student", "working", "exploring", "other", "private"] as const;
export const goals = [
  "career",
  "learning",
  "relationships",
  "creativity",
  "balance",
  "exploration",
] as const;
export const habits = ["learning", "consistency", "initiative"] as const;
export const ordinal = z.number().int().min(1).max(5);
export const answersSchema = z.strictObject({
  stage: z.enum(stages),
  reflection: ordinal,
  clarity: ordinal,
  learning: ordinal,
  consistency: ordinal,
  adaptability: ordinal,
  initiative: ordinal,
  support: ordinal.nullable(),
  connection: ordinal.nullable(),
  organization: ordinal.nullable(),
  restoration: ordinal.nullable(),
  aspiration: z.enum(goals),
});
export type Answers = z.infer<typeof answersSchema>;
export type Habits = Pick<Answers, (typeof habits)[number]>;
export type Feature = Exclude<keyof Answers, "stage" | "aspiration">;
export const questions = answersSchema.keyof().options;
export const weights = {
  career_learning: { learning: 50, initiative: 30, adaptability: 20 },
  goal_readiness: { clarity: 45, consistency: 35, initiative: 20 },
  financial_organization: { organization: 65, consistency: 25, clarity: 10 },
  relationships_support: { support: 45, connection: 40, adaptability: 15 },
  balance_rest: { restoration: 65, connection: 20, reflection: 15 },
  exploration: { initiative: 50, adaptability: 30, learning: 20 },
} as const;
export type Dimension = keyof typeof weights;
export const dimensions = Object.keys(weights) as Dimension[];
export const featureNames = (d: Dimension) => Object.keys(weights[d]) as Feature[];
const dim = z.enum(dimensions);
export const indexSchema = z.record(dim, z.number().int().min(0).max(100));
export type Indices = z.infer<typeof indexSchema>;
export const paths = ["baseline", "optimistic", "challenging"] as const;
const pathSchema = z.strictObject({
  id: z.enum(paths),
  habits: answersSchema.pick({ learning: true, consistency: true, initiative: true }),
  indices: indexSchema,
});
export const seedSchema = z.number().int().min(0).max(2147483647);
export const scenarioSchema = z.strictObject({
  schemaVersion: z.literal("1"),
  source: z.enum(["rule_based", "synthetic_model"]),
  seed: seedSchema,
  profile: z.enum(goals),
  indices: indexSchema,
  missing: z.array(answersSchema.keyof()).max(4),
  explanations: z.record(dim, z.array(answersSchema.keyof()).length(3)),
  scenarios: z.tuple([pathSchema, pathSchema, pathSchema]),
  limitations: z.string().max(200),
});
export type Result = z.infer<typeof scenarioSchema>;
export function byDimension<T>(make: (d: Dimension) => T) {
  return Object.fromEntries(dimensions.map((d) => [d, make(d)])) as Record<Dimension, T>;
}
export function score(a: Answers, original?: Indices): Indices {
  return byDimension((d) => {
    const entries = Object.entries(weights[d]) as [Feature, number][];
    if (original && !entries.some(([key]) => habits.some((h) => h === key))) return original[d];
    const points = entries.reduce((sum, [key, w]) => sum + ((a[key] ?? 3) - 1) * w, 0);
    return Math.round(points / 4);
  });
}
export function simulate(a: Answers, seed = 2027): Result {
  let state = seed;
  const rand = () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const indices = score(a);
  function path(id: (typeof paths)[number], direction: number) {
    const adjust = (x: number) =>
      direction === 0 ? x : Math.min(5, Math.max(1, x + direction * (rand() < 0.25 ? 2 : 1)));
    const changed = {
      learning: adjust(a.learning),
      consistency: adjust(a.consistency),
      initiative: adjust(a.initiative),
    };
    return { id, habits: changed, indices: score({ ...a, ...changed }, indices) };
  }
  return {
    schemaVersion: "1",
    source: "rule_based",
    seed,
    profile: a.aspiration,
    indices,
    missing: questions.filter((k) => a[k] === null),
    explanations: byDimension(featureNames),
    scenarios: [path("baseline", 0), path("optimistic", 1), path("challenging", -1)],
    limitations: "Illustrative simulation only. No event probabilities or forecasts.",
  };
}

const themes = [
  /\b(job|work|career|naukri|kaam|promotion)\b|नौकरी|काम|करियर/iu,
  /\b(learn\w*|stud\w*|read\w*|padhai|seekh\w*|skills?)\b|सीख|पढ़|पढ़|कौशल/iu,
  /\b(friend\w*|family|connection\w*|dost\w*|risht\w*|parents)\b|दोस्त|रिश्त|परिवार/iu,
  /\b(art|music|paint\w*|writ\w*|likh\w*|creat\w*)\b|लिख|कला|संगीत/iu,
  /\b(rest|balance|sleep|sukoon|aaram|peace)\b|आराम|सुकून|नींद/iu,
  /\b(travel\w*|explor\w*|ghoom\w*|safar|adventure\w*)\b|यात्रा|सफ़र|घूम/iu,
];
export function detectTheme(value: string) {
  return goals[themes.findIndex((r) => r.test(value.normalize("NFC")))] ?? null;
}
