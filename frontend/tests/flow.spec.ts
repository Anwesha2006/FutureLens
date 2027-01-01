import { test, expect, Page } from "@playwright/test";
import sharp from "sharp";
import { mkdirSync } from "node:fs";
const shots = "../.tools/screens/";
mkdirSync(shots, { recursive: true });
async function snap(page: Page, name: string) {
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: shots + name + ".png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  );
}
test("landing layouts", async ({ page }) => {
  await page.goto("/");
  for (const [width, height] of [
    [1440, 900],
    [390, 844],
    [320, 640],
    [1024, 768],
    [768, 1024],
    [1920, 900],
  ]) {
    await page.setViewportSize({ width, height });
    await snap(page, "home" + width);
  }
});
test("sample cards work independently of quiz answers", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const cards = page.locator(".montage button");
  await expect(cards).toHaveCount(5);
  await expect(page.getByRole("heading", { name: "Your 2027, revealed." })).toBeVisible();
  expect(
    await page.locator(".montage").evaluate((el) => el.getAnimations({ subtree: true }).length),
  ).toBe(0);
  for (const type of ["bingo", "photo", "stats", "letter", "ticket"]) {
    const open = page.locator(".peek-" + type);
    await open.click();
    const modal = page.getByRole("dialog");
    await expect(modal).toBeVisible();
    if (type === "bingo") {
      await expect(modal.locator(".sample-board button")).toHaveCount(9);
      const first = modal.locator(".sample-board button").first();
      await first.press("Space");
      await expect(first).toHaveAttribute("aria-pressed", "false");
    }
    if (type === "ticket") {
      await expect(modal.locator(".scratch p")).toHaveCount(0);
      await modal.getByText("Reveal spoiler").press("Enter");
      await expect(modal.locator(".scratch p")).toContainText("laughing");
    }
    if (type === "photo") await expect(modal.locator("img")).toHaveCount(4);
    if (type === "stats") await expect(modal.locator("dd")).toHaveCount(5);
    if (type === "letter") await expect(modal.locator("p")).toHaveCount(2);
    await page.keyboard.press("Escape");
    await expect(open).toBeFocused();
  }
  expect(await page.evaluate(() => sessionStorage.getItem("futurelens-v1"))).toBeNull();
  await page.locator(".hero .primary").click();
  await expect(page.locator(".nickname")).toHaveValue("");
});
test("cancel, skip, native sharing, copy and restart", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "canShare", { value: () => true });
    Object.defineProperty(navigator, "share", {
      value: async (data: ShareData) => {
        document.body.dataset.shared = data.files?.[0]?.name + " " + data.text;
      },
    });
  });
  await page.goto("/");
  await page.locator("header .how").click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".hero .primary").click();
  await page.locator(".nickname").fill("Ari");
  await page.locator(".nickname").press("Enter");
  for (let i = 1; i < 9; i++) await page.locator(".choices button").nth(2).click();
  await page.route(
    "**/api/scenario",
    async (route) => {
      await new Promise((r) => setTimeout(r, 2000));
      await route.abort();
    },
    { times: 1 },
  );
  await page.locator(".choices button").last().click();
  await expect(page.locator(".card-stack.assembling")).toBeVisible();
  await expect(page.getByRole("status")).toContainText("Gathering your picks");
  await page.locator(".card-stack").evaluate(async (node) => {
    await Promise.all(node.getAnimations({ subtree: true }).map((a) => a.finished));
  });
  await snap(page, "loader");
  await page.locator(".loading").getByText("Cancel").click();
  await expect(page.locator(".choices button").last()).toHaveAttribute("aria-pressed", "true");
  await page.locator(".question .primary").click();
  await page.getByText("Skip animation").click();
  await expect(page.locator(".unveil")).toHaveCount(0);
  await expect(page.locator("#board-offer")).toHaveCount(0);
  const scratch = page.locator(".scratch canvas");
  await scratch.scrollIntoViewIfNeeded();
  const box = (await scratch.boundingBox())!;
  await page.mouse.move(box.x + 10, box.y + 40);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width - 10, box.y + 40, { steps: 12 });
  await page.mouse.up();
  await expect(scratch).toBeVisible();
  await expect(page.locator(".scratch p, #board-offer")).toHaveCount(0);
  // Repeated rubbing of the same strip must not inflate coverage.
  for (const fraction of [0.25, 0.25, 0.53, 0.82]) {
    await expect(scratch).toBeVisible();
    await page.mouse.move(box.x + 10, box.y + box.height * fraction);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 10, box.y + box.height * fraction, { steps: 12 });
    await page.mouse.up();
  }
  await expect(scratch).toHaveCount(0);
  await page.getByText("Yes, create mine").click();
  await page.locator(".priorities button").first().click();
  await page.getByText("Create my board").click();
  await page.locator(".studio .actions button").last().click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-shared",
    "FutureLens-2027-wallpaper.png undefined",
  );
  await page.locator("#keepsake .primary").click();
  await expect(page.locator("body")).toHaveAttribute("data-shared", /FutureLens-2027.png .*\/$/);
  await page.locator("#keepsake .actions button").last().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    new URL(page.url()).origin + "/",
  );
  await page.locator(".restart").click();
  await page.locator("dialog[open] .primary").click();
  await expect(page.locator("progress")).toHaveAttribute("value", "1");
  await expect(page.locator("input:checked")).toHaveCount(0);
});
for (const lang of ["en", "hi", "mix"]) {
  test("guest in " + lang, async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "canShare", { value: () => false });
    });
    const errors: string[] = [],
      sent: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (msg) => {
      if (msg.type() === "error" && !msg.text().includes("ERR_FAILED")) errors.push(msg.text());
    });
    page.on("request", (req) => {
      if (req.method() === "POST") sent.push(req.postData() || "");
    });
    await page.setViewportSize(
      lang === "en"
        ? { width: 1366, height: 850 }
        : lang === "hi"
          ? { width: 320, height: 700 }
          : { width: 390, height: 844 },
    );
    await page.goto("/");
    await page.locator("header select").selectOption(lang);
    await page.locator(".hero .primary").click();
    await page.locator(".save input").first().check();
    await page.locator(".question .primary").click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    const name = ["Ari", "मीरा", "Riya"][["en", "hi", "mix"].indexOf(lang)];
    const profile = ["en", "hi", "mix"].indexOf(lang);
    await page.locator(".nickname").fill(" ".repeat(4));
    await page.locator(".question .primary").click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    await page.locator(".nickname").fill("x".repeat(60));
    expect((await page.locator(".nickname").inputValue()).length).toBe(40);
    await page.locator(".nickname").fill(name);
    if (lang === "hi") await page.locator(".question input[type=checkbox]").last().check();
    await page.locator(".question .primary").click();
    await page.locator(".choices button").last().press("Space");
    await page.locator(".question .actions button").first().click();
    await expect(page.locator(".choices button").last()).toHaveAttribute("aria-pressed", "true");
    await page.reload();
    await expect(page.locator("progress")).toHaveAttribute("value", "2");
    await snap(page, "quiz" + lang);
    if (lang === "mix") await page.route("**/api/scenario", (route) => route.abort());
    const answers = [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [1, 2, 1, 2, 3, 2, 3, 2, 1],
      [2, 4, 4, 4, 4, 1, 2, 3, 3],
    ][profile];
    for (let i = 1; i < 10; i++) {
      await expect(page.locator("progress")).toHaveAttribute("value", String(i + 1));
      await expect(page.locator("progress")).toHaveAttribute("max", "10");
      await expect(
        page.locator(".question input, .question textarea, .question select"),
      ).toHaveCount(0);
      const options = page.locator(".choices button");
      await expect(options).toHaveCount(5);
      await options.nth(answers[i - 1]).click();
    }
    await expect(page.locator("#story")).toContainText(name);
    await expect(page.locator("#roll img")).toHaveCount(4);
    await expect(page.locator("#story + #wishes + #roll + #letter + #spoiler")).toBeVisible();
    const words = (await page.locator(".letter p").allTextContents()).join(" ").split(/\s+/).length;
    expect(words).toBeGreaterThanOrEqual(70);
    expect(words).toBeLessThanOrEqual(110);
    await page.locator("#letter").scrollIntoViewIfNeeded();
    await snap(page, "letter" + lang);
    expect(sent.join("")).not.toContain(name);
    if (lang === "hi") expect(sent.length).toBe(0);
    await page.locator("#story").scrollIntoViewIfNeeded();
    await snap(page, "result" + lang);
    await page.locator("#wishes").scrollIntoViewIfNeeded();
    await snap(page, "wishes" + lang);
    await page.locator("#roll").scrollIntoViewIfNeeded();
    await snap(page, "roll" + lang);
    await expect(page.locator("#board-offer,.priorities,#vision,#outlook")).toHaveCount(0);
    await page.locator("#spoiler").scrollIntoViewIfNeeded();
    await snap(page, "scratch" + lang);
    await page.locator("#spoiler button").press("Enter");
    await expect(page.locator("#board-offer")).toBeVisible();
    await expect(page.locator(".priorities,#vision")).toHaveCount(0);
    await page.locator("#board-offer .primary").click();
    await expect(page.locator("#vision")).toHaveCount(0);
    await expect(page.locator("#board-offer .primary")).toBeDisabled();
    const choices = page.locator(".priorities button");
    for (const index of [[0, 1, 3], [2, 4], [5]][profile]) await choices.nth(index).click();
    if (!profile) {
      await expect(choices.nth(4)).toBeDisabled();
      await choices.nth(3).click();
      await expect(choices.nth(4)).toBeEnabled();
      await choices.nth(3).click();
    }
    await page.locator("#board-offer .primary").click();
    await expect(page.locator(".artwork > button")).toHaveCount(8);
    await page.locator("#vision").scrollIntoViewIfNeeded();
    await snap(page, "board" + lang);
    const originalTiles = await page
      .locator(".artwork > button")
      .evaluateAll((items) => items.map((x) => x.getAttribute("aria-label")));
    await captureBoard(page, lang, 1920);
    await page.locator(".formats button").last().click();
    await captureBoard(page, lang, 1350);
    await page.locator(".artwork > button").nth(6).click();
    await page.locator(".gallery button").first().click();
    await expect(page.locator(".artwork > button")).toHaveCount(8);
    const editedTiles = await page
      .locator(".artwork > button")
      .evaluateAll((items) => items.map((x) => x.getAttribute("aria-label")));
    expect(editedTiles.filter((x, i) => x !== originalTiles[i])).toHaveLength(1);
    await page.locator(".studio .moods button").last().click();
    await expect(page.locator(".studio .moods button").last()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await captureBoard(page, lang + "-edited", 1350, true);
    await expect(page.locator("#vision + #stats + #bingo + #outlook")).toBeVisible();
    await expect(page.locator("#stats dd")).toHaveCount(5);
    await page.locator("#stats").scrollIntoViewIfNeeded();
    await snap(page, "stats" + lang);
    const squares = page.locator(".squares input");
    await expect(squares).toHaveCount(9);
    for (const i of [0, 4, 8]) await squares.nth(i).check();
    await expect(page.locator(".winner")).toHaveCount(3);
    await squares.nth(4).uncheck();
    await expect(page.locator(".winner")).toHaveCount(0);
    await page.locator("#bingo").scrollIntoViewIfNeeded();
    await snap(page, "bingo" + lang);
    await page.locator(".squares button").first().click();
    await page.locator("#bingo dialog input").fill("   ");
    await expect(page.locator("#bingo dialog .primary")).toBeDisabled();
    await page.locator("#bingo dialog input").fill("Private bingo example");
    await page.locator("#bingo dialog .primary").click();
    await expect(page.locator(".squares label").first()).toContainText("Private bingo example");
    expect(sent.join("")).not.toContain("Private bingo example");
    await expect(page.locator(".dimensions details")).toHaveCount(6);
    await expect(page.locator(".timeline button")).toHaveCount(12);
    await page.locator(".timeline button").nth(5).click();
    await expect(page.locator("#month5")).toBeVisible();
    const bars = page.locator(".bar");
    const original = await bars.allTextContents();
    await page.locator(".paths button").nth(1).click();
    expect(await bars.allTextContents()).not.toEqual(original);
    await page.getByRole("slider").first().press("End");
    await page.locator(".simulator button").click();
    expect(await bars.allTextContents()).toEqual(original);
    await page.locator("#keepsake").scrollIntoViewIfNeeded();
    await snap(page, "share" + lang);
    const pending = page.waitForEvent("download");
    await page.locator("#keepsake .actions button").first().click();
    const download = await pending;
    const png = sharp(await download.path());
    const meta = await png.metadata();
    expect([meta.width, meta.height, meta.format]).toEqual([1080, 1920, "png"]);
    await png.resize(360).toFile(shots + "card" + lang + ".png");
    await page.reload();
    await expect(page.locator(".letter")).toBeVisible();
    await expect(page.locator(".studio .moods button").last()).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await page.locator("header select").selectOption(lang === "en" ? "hi" : "en");
    await expect(page.locator(".letter")).toBeVisible();
    await expect(squares.first()).toBeChecked();
    await expect(page.locator(".squares label").first()).toContainText("Private bingo example");
    await page.locator(".brand").click();
    await page.locator(".hero .primary").click();
    await expect(page.locator(".letter")).toBeVisible();
    await page.locator("footer button").last().click();
    await page.locator("dialog[open] .primary").click();
    await expect(page.locator(".hero")).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("futurelens-v1"))).toBeNull();
    expect(errors).toEqual([]);
  });
}

test("decline board and change the spoiler from results", async ({ page }) => {
  await page.goto("/");
  await page.locator(".hero .primary").click();
  await page.locator(".nickname").fill("Kira");
  await page.locator(".question input[type=checkbox]").last().check();
  await page.locator(".question .primary").click();
  for (let i = 0; i < 9; i++) await page.locator(".choices button").first().click();
  await expect(page.locator("#spoiler h2")).toHaveText("My Biggest Achievement");
  await page.getByText("Edit answers").click();
  await expect(page.locator("progress")).toHaveAttribute("value", "10");
  await page.locator(".choices button").nth(1).click();
  await expect(page.locator("#spoiler h2")).toHaveText("My Love Story");
  await page.locator("#spoiler button").click();
  await expect(page.locator(".scratch")).toContainText("samosa");
  await page.getByText("Not now").click();
  await expect(page.locator("#board-offer + #stats + #bingo + #outlook")).toBeVisible();
  await expect(page.locator("#vision, .priorities, .moods")).toHaveCount(0);
  await expect(page.locator(".timeline button")).toHaveCount(12);
  await expect(page.locator("#keepsake")).toBeVisible();
  const square = page.locator(".squares input").last();
  const edit = page.locator(".squares button").last();
  const wording = page.locator("#bingo dialog input");
  await square.check();
  await edit.click();
  const suggestion = await wording.inputValue();
  await wording.fill("Private bingo example");
  await page.getByRole("button", { name: "Restore suggestion" }).click();
  await expect(wording).toHaveValue(suggestion);
  await wording.fill("Private bingo example");
  await wording.press("Enter");
  await expect(page.locator(".squares label").last()).toHaveText("Private bingo example");
  await page.getByText("Edit answers").click();
  await page.locator(".choices button").last().click();
  await expect(page.locator("#board-offer, #stats, #bingo")).toHaveCount(0);
  await page.locator("#spoiler button").click();
  await page.getByText("Not now").click();
  await expect(square).not.toBeChecked();
  await expect(page.locator(".squares label").last()).not.toHaveText("Private bingo example");
  await page.locator("#board-offer button").click();
  await expect(page.locator(".priorities")).toBeVisible();
});

async function captureBoard(page: Page, name: string, height: number, share = false) {
  const pending = page.waitForEvent("download", { timeout: 10000 });
  await page
    .locator(".studio .actions button")
    .nth(share ? 1 : 0)
    .click();
  const file = await pending;
  await file.saveAs(shots + "full-" + name + height + ".png");
  const image = sharp(await file.path());
  const meta = await image.metadata();
  expect([meta.format, meta.width, meta.height]).toEqual(["png", 1080, height]);
  expect(meta.exif).toBeUndefined();
  await image.resize(400).toFile(shots + "vision-" + name + height + ".png");
}

test("touch scratch stays secret through two full passes and reveals on a third stroke", async ({
  browser,
}) => {
  const context = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "no-preference",
  });
  const page = await context.newPage();
  try {
    await page.goto("/");
    await page.locator(".peek-ticket").tap();
    await page.locator(".example .close").tap();
    await page.locator(".hero .primary").tap();
    await page.locator(".nickname").fill("Sam");
    await page.locator(".question input[type=checkbox]").last().check();
    await page.locator(".question .primary").tap();
    for (let i = 0; i < 9; i++) await page.locator(".choices button").first().tap();
    await expect(page.locator(".in-motion")).toBeVisible();
    const scratch = page.locator(".scratch canvas");
    await scratch.scrollIntoViewIfNeeded();
    const box = (await scratch.boundingBox())!;
    const cdp = await context.newCDPSession(page);
    const touch = async (type: "touchStart" | "touchMove" | "touchEnd", x: number, y: number) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd" ? [] : [{ x: box.x + box.width * x, y: box.y + box.height * y }],
      });
    for (let i = 0; i < 3; i++) {
      await expect(page.locator(".scratch p,#board-offer")).toHaveCount(0);
      const y = i === 0 ? 0.14 : i === 1 ? 0.62 : 0.86;
      await touch("touchStart", 0.03, y);
      await touch("touchMove", 0.97, y);
      if (i === 0) {
        await touch("touchMove", 0.97, 0.38);
        await touch("touchMove", 0.03, 0.38);
      }
      await touch("touchEnd", 0, 0);
    }
    await expect(page.locator(".scratch p")).toContainText("victory song");
    await expect(page.locator("#board-offer")).toBeVisible();
  } finally {
    await context.close();
  }
});
