import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { copy } from "../lib/copy";
import { brief, briefSchema, template } from "../lib/story";
import { genderChoices, scenarioInputs, boardContext } from "../lib/quiz";
import { simulate } from "../lib/engine";
import { generate } from "../lib/server";
import { imagine } from "../lib/reveal";
import {
  imagePrompts,
  tileSource,
  compose,
  boardSchema,
  topics,
  moods,
  fitScenes,
  sceneSchema,
} from "../lib/vision";

const picks = {
  gender: 0,
  stage: 1,
  unfinished: 3,
  wish: 2,
  blocker: 1,
  release: 3,
  response: 4,
  identity: 4,
  spoiler: 0,
};
const input = scenarioInputs(picks);
const { indices } = simulate(input);

test("gender stays out of scores, activities, interests and PNG data", () => {
  assert.equal(copy("en").prompts[1], "How do you identify?");
  assert.deepEqual(copy("en").options[1], [
    "Male",
    "Female",
    "Non-binary",
    "Another identity",
    "Prefer not to say",
  ]);
  for (const [gender, answer] of genderChoices.entries()) {
    const quiz = { ...picks, gender };
    const inputs = scenarioInputs(quiz);
    assert.deepEqual(inputs, input);
    assert.deepEqual(imagine(quiz, "en").stats, imagine(picks, "en").stats);
    const prompts = imagePrompts(answer);
    assert.equal(prompts.photographer, answer);
    for (const mood of moods) {
      const board = boardSchema.parse(
        compose(
          inputs,
          ["relationships", "balance", "learning"],
          mood,
          boardContext(quiz),
          45,
          answer,
        ),
      );
      assert.equal(board.mood, mood);
      assert.equal(board.photos[0].topic, "relationships");
      assert.doesNotMatch(
        JSON.stringify(board),
        /gender|male|non-binary|another identity|prefer not/i,
      );
      assert.equal(new Set(board.photos.map(tileSource)).size, 8);
      for (const item of board.photos) {
        assert.ok(existsSync("public" + tileSource(item)));
        assert.ok(
          prompts.scenes
            .find((s) => s.topic === item.topic)
            ?.options.some((x) => x.mood === item.mood),
        );
        assert.doesNotMatch(tileSource(item), /(linen|wild)-movement.webp/);
        if (answer === "Prefer not to say" && item.topic === "relationships")
          assert.equal(item.mood, "linen");
      }
    }
  }
  assert.deepEqual(imagePrompts(), imagePrompts("Prefer not to say"));
  const selected = fitScenes(
    [
      { mood: "wild", topic: "movement" },
      { mood: "linen", topic: "movement" },
    ],
    "Prefer not to say",
  );
  assert.deepEqual(selected.map(tileSource), ["/vision/breathe.svg", "/vision/stride.svg"]);
});

test("structured provider receives the exact identification and image directions, with validated fallback", async (t) => {
  const old = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (old === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = old;
  });
  const scenes = sceneSchema.parse(Object.fromEntries(topics.map((x) => [x, "linen"])));
  const [opening, turn, ending] = imagine(picks, "en").story;
  const edition = {
    opening,
    turn,
    ending,
    stats: ["First draft", "The detour", "Plan again", "Taking time", "Comedy"],
    possibilities: Array(6).fill("A lucky meeting could lead to a new project."),
    scenes,
  };
  let result: unknown;
  const sent: string[] = [];
  t.mock.method(globalThis, "fetch", async (_url: unknown, init: RequestInit = {}) => {
    const payload = JSON.parse(String(init.body));
    sent.push(payload.contents[0].parts[0].text);
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }],
    });
  });
  for (const [gender, answer] of genderChoices.entries()) {
    const context = briefSchema.parse(
      brief("en", input, indices, "secret", false, { ...picks, gender }),
    );
    result = { ...template(context), edition };
    const response = await generate(context);
    assert.equal(response.source, "gemini");
    const request = JSON.parse(sent[gender]);
    assert.equal(request.gender, answer);
    assert.equal(request.imagePrompts.photographer, answer);
    assert.equal(request.inspiration.wish, "Finding My Person");
    assert.ok(!sent[gender].includes("secret"));
    assert.deepEqual(response.story.edition, edition);
  }
  const context = brief("en", input, indices, "", false, picks);
  for (const invalid of [
    { stats: [] },
    { scenes: { career: "unknown" } },
    { opening: "Short" },
    { stats: ["Female", "Male", "Next step", "Ideas", "Party"] },
  ]) {
    result = { ...template(context), edition: { ...edition, ...invalid } };
    assert.equal((await generate(context)).source, "template");
  }
  assert.ok(!briefSchema.safeParse({ ...context, gender: "random" }).success);
  const tiles = fitScenes(
    [
      { mood: "noir", topic: "learning" },
      { mood: "wild", topic: "learning" },
    ],
    "Non-binary",
    scenes,
  );
  assert.equal(tiles[1].mood, "linen");
});
