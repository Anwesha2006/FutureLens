import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  answersSchema,
  simulate,
  score,
  goals,
  languages,
  detectTheme,
  scenarioSchema,
} from "../lib/engine";
import { brief, briefSchema, storySchema, template } from "../lib/story";
import { copy } from "../lib/copy";
import { inference, generate } from "../lib/server";
const profiles = JSON.parse(readFileSync("../shared/profiles.json", "utf8"));
const a = answersSchema.parse(profiles[0].answers);
const b = brief("en", a, score(a), "private note");
test("seeded parity, endpoints and bounds", async () => {
  delete process.env.ML_BACKEND_URL;
  for (const q of profiles) {
    const base = simulate(q.answers, q.seed);
    assert.deepEqual(simulate(q.answers, q.seed), base);
    assert.deepEqual(await inference(q.answers, q.seed), { ...base, source: "synthetic_model" });
    scenarioSchema.parse(base);
    for (const p of base.scenarios)
      assert.deepEqual(score({ ...q.answers, ...p.habits }, base.indices), p.indices);
    if (process.env.TEST_BACKEND) {
      const res = await fetch(process.env.TEST_BACKEND + "/v1/scenario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(q),
      });
      assert.deepEqual((await res.json()).scenarios, base.scenarios);
    }
  }
  assert.deepEqual(score(a), score({ ...a, stage: "student", organization: 3, support: 3 }));
  assert.equal(score({ ...a, learning: 1 }).career_learning, 33);
  assert.equal(score({ ...a, learning: 1 }).balance_rest, score(a).balance_rest);
  assert(!answersSchema.safeParse({ ...a, reflection: "4" }).success);
});
test("complete translation and fallback combinations", () => {
  for (const lang of languages) {
    const c = copy(lang);
    assert.equal(c.prompts.length, 13);
    assert.equal(c.months.length, 12);
    for (const profile of goals)
      for (const stage of answersSchema.shape.stage.options)
        for (const steady of [false, true]) {
          const story = template({ ...b, lang, profile, stage, steady });
          const parsed = storySchema.safeParse(story);
          assert(
            parsed.success,
            lang + " " + story.letter.split(/\s+/).length + " " + parsed.error?.message,
          );
        }
  }
  assert.equal(detectTheme("दोस्त"), "relationships");
  assert.equal(detectTheme("sukoon"), "balance");
  assert(!briefSchema.safeParse({ ...b, text: "secret" }).success);
  assert(!briefSchema.safeParse({ ...b, consent: true, text: "a".repeat(501) }).success);
});
test("provider consent, timeout, malformed JSON, missing key and ML outage", async (t) => {
  delete process.env.GEMINI_API_KEY;
  assert.equal((await generate(b)).source, "template");
  process.env.GEMINI_API_KEY = "test-only";
  const mock = t.mock.method(globalThis, "fetch", async () => new Response("oops"));
  assert.equal((await generate(b)).source, "template");
  mock.mock.mockImplementation(async () => {
    throw new DOMException("timeout", "TimeoutError");
  });
  assert.equal((await generate(b)).source, "template");
  process.env.ML_BACKEND_URL = "http://localhost:8000";
  assert.equal((await inference(a, 0)).source, "rule_based");
  mock.mock.mockImplementation(async (_url: unknown, init: RequestInit = {}) => {
    const payload = JSON.stringify(init.body);
    assert(
      !payload.includes("private note") &&
        !payload.includes("student") &&
        !payload.includes("example.com"),
    );
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(template(b)) }] } }],
    });
  });
  assert.equal((await generate(b)).source, "gemini");
  assert.equal(
    (await generate({ ...b, consent: true, text: "hi x@example.com" })).source,
    "gemini",
  );
});
