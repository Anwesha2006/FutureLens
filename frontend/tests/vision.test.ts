import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { type Answers, goals, languages, stages } from "../lib/engine";
import {
  boardSchema,
  boardWords,
  compose,
  moods,
  photo,
  prioritiesSchema,
  topics,
} from "../lib/vision";

const base: Answers = {
  stage: "student",
  aspiration: "learning",
  reflection: 3,
  clarity: 4,
  initiative: 3,
  consistency: 2,
  learning: 3,
  adaptability: 4,
  support: null,
  connection: null,
  organization: null,
  restoration: null,
};

test("local catalog, coverage and selection bounds", () => {
  for (const mood of moods)
    for (const topic of topics) assert.ok(existsSync("public" + photo(mood, topic)));
  for (const invalid of [[], goals.slice(0, 4), ["balance", "balance"], ["unknown"]])
    assert.equal(prioritiesSchema.safeParse(invalid).success, false);
  for (const aspiration of goals)
    for (const stage of stages)
      for (const mood of moods) {
        const a = { ...base, stage, aspiration };
        const board = compose(a, [aspiration], mood, "music");
        boardSchema.parse(board);
        assert.equal(board.photos[0].topic, aspiration);
        assert.ok(board.photos.some((x) => x.topic === "creativity"));
        assert.deepEqual(board, compose(a, [aspiration], mood, "music"));
        for (const lang of languages) {
          const words = boardWords(lang, [aspiration], true);
          assert.ok(Object.values(words).every(Boolean));
          assert.notEqual(words.theme, boardWords(lang, [aspiration], false).theme);
        }
      }
});

test("named activities select the corresponding scene without reproducing the note", () => {
  for (const [activity, expected] of [
    ["play piano", "noir-creativity"],
    ["learn pottery", "linen-creativity"],
    ["practice yoga", "wild-movement"],
    ["run a marathon", "linen-movement"],
  ]) {
    const note = "Private name private@example.org " + activity;
    const board = compose(base, ["learning", "balance"], "bloom", note);
    const images = board.photos.map((p) => photo(p.mood, p.topic));
    assert.ok(images.includes("/vision/" + expected + ".webp"));
    assert.doesNotMatch(JSON.stringify(board), /private|example/i);
  }
});

test("different lives and goals produce distinct boards even within one aesthetic", () => {
  const boards = [
    compose(base, ["learning", "creativity"], "linen", "a private name and email@example.com"),
    compose(
      { ...base, stage: "working", aspiration: "career", consistency: 5 },
      ["career", "relationships"],
      "linen",
      "savings",
    ),
    compose(
      { ...base, stage: "exploring", aspiration: "exploration", initiative: 5 },
      ["exploration", "balance"],
      "linen",
      "yoga",
    ),
  ];
  for (const [i, board] of boards.entries()) {
    boardSchema.parse(board);
    assert.doesNotMatch(JSON.stringify(board), /private|email|student|working|exploring/);
    assert.ok(board.photos.some((p) => p.topic === ["creativity", "savings", "movement"][i]));
    for (const other of boards.slice(i + 1)) {
      const common = board.photos.filter((p) =>
        other.photos.some((q) => p.topic === q.topic && p.mood === q.mood),
      );
      assert.ok(common.length <= 5, "at least three different scenes");
    }
  }
});
