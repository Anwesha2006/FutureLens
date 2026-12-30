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
  await expect(page.locator("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator(".hero .primary").click();
  for (let i = 0; i < 12; i++) {
    await page.getByRole("radio").nth(2).check();
    await page.locator(".question .primary").click();
  }
  await page.route(
    "**/api/scenario",
    async (route) => {
      await new Promise((r) => setTimeout(r, 2000));
      await route.abort();
    },
    { times: 1 },
  );
  await page.locator(".question .primary").click();
  await page.locator(".loading").getByText("Cancel").click();
  await expect(page.locator("textarea")).toBeVisible();
  await page.locator(".note input").first().check();
  await page.locator(".question .primary").click();
  await page.getByText("Skip animation").click();
  await expect(page.locator(".unveil")).toHaveCount(0);
  await page.locator("#keepsake .primary").click();
  await expect(page.locator("body")).toHaveAttribute("data-shared", /FutureLens-2027.png .*\/$/);
  await page.locator("#keepsake .actions button").last().click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    new URL(page.url()).origin + "/",
  );
  await page.locator(".restart").click();
  await page.locator("dialog .primary").click();
  await expect(page.locator("progress")).toHaveAttribute("value", "1");
  await expect(page.locator("input:checked")).toHaveCount(0);
});
for (const lang of ["en", "hi", "mix"]) {
  test("guest in " + lang, async ({ page }) => {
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
    await page.locator("select").selectOption(lang);
    await page.locator(".hero .primary").click();
    await page.locator(".save input").first().check();
    await page.locator(".question .primary").click();
    await expect(page.locator("main").getByRole("alert")).toBeVisible();
    await page.getByRole("radio").first().focus();
    await page.keyboard.press("Space");
    await page.locator(".question .primary").click();
    await page.locator(".question .actions button").first().click();
    await expect(page.getByRole("radio").first()).toBeChecked();
    await page.locator(".question .primary").click();
    await page.reload();
    await expect(page.locator("progress")).toHaveAttribute("value", "2");
    await snap(page, "quiz" + lang);
    for (let i = 1; i < 12; i++) {
      await page
        .getByRole("radio")
        .nth(i >= 7 && i <= 10 ? -1 : 1)
        .check();
      await page.locator(".question .primary").click();
    }
    await page.locator("textarea").fill("x".repeat(600));
    expect((await page.locator("textarea").inputValue()).length).toBe(500);
    await page.locator("textarea").fill("secret-test-word music");
    if (lang === "hi") await page.locator(".note input").first().check();
    if (lang === "mix") await page.route("**/api/scenario", (route) => route.abort());
    await page.locator(".question .primary").click();
    await expect(page.locator(".letter")).toBeVisible();
    expect(sent.join("")).not.toContain("secret-test-word");
    if (lang === "hi") expect(sent.length).toBe(0);
    await snap(page, "result" + lang);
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
    await page.locator("select").selectOption(lang === "en" ? "hi" : "en");
    await expect(page.locator(".letter")).toBeVisible();
    await page.locator(".brand").click();
    await page.locator(".hero .primary").click();
    await expect(page.locator(".letter")).toBeVisible();
    await page.locator("footer button").last().click();
    await page.locator("dialog .primary").click();
    await expect(page.locator(".hero")).toBeVisible();
    expect(await page.evaluate(() => sessionStorage.getItem("futurelens-v1"))).toBeNull();
    expect(errors).toEqual([]);
  });
}
