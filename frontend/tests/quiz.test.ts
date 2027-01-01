import { completedLines, emptyBingo, bingoSchema } from "../lib/play";
import { test } from "node:test";
import assert from "node:assert/strict";
import { copy } from "../lib/copy";
import { languages, simulate } from "../lib/engine";
import { fields, nickname, quizSchema, scenarioInputs, boardContext } from "../lib/quiz";
import { imagine } from "../lib/reveal";
import { compose, boardSchema } from "../lib/vision";

const base = quizSchema.parse(Object.fromEntries(fields.map((field) => [field, 0])));

test("one nickname and nine single choices in each language", () => {
  assert.equal(fields.length, 9);
  assert.equal(copy("en").prompts[0], "What would your future self call you?");
  assert.equal(nickname.safeParse("   ").success, false);
  assert.equal(nickname.safeParse("X".repeat(41)).success, false);
  for (const lang of languages) {
    const { options, prompts } = copy(lang);
    assert.equal(prompts.length, 10);
    assert.deepEqual(
      options.map((row) => new Set(row).size),
      [0, 5, 5, 5, 5, 5, 5, 5, 5, 5],
    );
  }
  for (const value of [-1, 5, [], null, "2", 1.5])
    assert.equal(quizSchema.safeParse({ ...base, gender: value }).success, false);
});

test("every choice changes a relevant part of the reveal", () => {
  for (const lang of languages)
    for (const field of fields) {
      const variants = Array.from({ length: 5 }, (_, i) => {
        const q = { ...base, [field]: i };
        const output = imagine(q, lang);
        assert.equal(output.wishes.length, 3);
        assert.equal(new Set(output.frames.map((frame) => frame.src)).size, 4);
        assert.ok(output.note.split(/\s+/).length <= 35);
        assert.ok(!JSON.stringify(output).includes("undefined"));
        return field === "spoiler" ? output.twist : output.story.join(" ");
      });
      assert.equal(new Set(variants).size, field === "gender" ? 1 : 5, field);
    }
});

test("scenario settings are stage-independent and the board includes the requested themes and the quiz wish", () => {
  const scores = simulate(scenarioInputs(base)).indices;
  for (let stage = 0; stage < 5; stage++) {
    assert.deepEqual(simulate(scenarioInputs({ ...base, stage })).indices, scores);
    const q = { ...base, stage, wish: stage };
    const board = compose(
      scenarioInputs(q),
      ["balance", "learning", "creativity"],
      "linen",
      boardContext(q),
    );
    boardSchema.parse(board);
    for (const topic of ["balance", "learning", "creativity", boardContext(q)[0]])
      assert.ok(board.photos.some((p) => p.topic === topic));
  }
});

test("every letter combination fits the compact card and stays shorter than the story", () => {
  for (const lang of languages)
    for (let n = 0; n < 625; n++) {
      const q = {
        ...base,
        unfinished: n % 5,
        wish: Math.floor(n / 5) % 5,
        release: Math.floor(n / 25) % 5,
        blocker: Math.floor(n / 125),
      };
      const { letterToMyself, story } = imagine(q, lang);
      const count = letterToMyself.join(" ").split(/\s+/).length;
      assert.ok(count >= 70 && count <= 110, lang + " " + count);
      assert.ok(count < story.join(" ").split(/\s+/).length);
    }
});

test("playful stats and bingo respond to each profile and retain a stable order", () => {
  for (const lang of languages) {
    const original = imagine(base, lang);
    assert.equal(original.stats.length, 5);
    assert.equal(new Set(original.bingo).size, 9);
    for (const field of fields) {
      const variants = Array.from({ length: 5 }, (_, i) => imagine({ ...base, [field]: i }, lang));
      assert.equal(
        new Set(variants.map((r) => r.bingo.join("|"))).size,
        field === "gender" ? 1 : 5,
      );
      if (["wish", "stage", "response", "identity", "spoiler"].includes(field)) {
        assert.equal(new Set(variants.map((r) => JSON.stringify(r.stats))).size, 5);
      }
    }
  }
  const board = emptyBingo();
  board.forEach((cell) => {
    cell.marked = true;
  });
  assert.equal(completedLines(board).length, 8);
  board[4].marked = false;
  assert.equal(completedLines(board).length, 4);
  board[1].wording = "  ";
  assert.equal(bingoSchema.safeParse(board).success, false);
});
