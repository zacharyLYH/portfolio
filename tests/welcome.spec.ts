import { test, expect } from "@playwright/test";

test("page fades in on mount", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "checked once on desktop");

  await page.goto("/");
  await expect(page.locator(".app-host")).toHaveCSS(
    "animation-name",
    "page-fade-in",
  );
});

test("welcome identifies Zachary and links to core content", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();
  await expect(page.getByText("Fast interfaces, honest copy")).toBeVisible();
  await expect(page.getByRole("button", { name: /View projects/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Read about me/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /Social/ })).toBeVisible();
});

test("welcome actions open project and social files", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /View projects/ }).click();
  await expect(page.getByText("Atlas Dashboard", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("region", { name: "Source" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Preview" })).toBeVisible();

  await page.getByRole("button", { name: "Open README" }).click();
  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();

  await page.getByRole("button", { name: /Social/ }).click();
  await expect(page.locator('pre[data-highlighted="typescript"]')).toBeVisible();
  const github = page.getByRole("link", {
    name: /github\.com\/zacharyLYH/,
  });
  await expect(github).toBeVisible();
  await expect(github).toHaveAttribute("target", "_blank");
});

test("email links open a closable compose card", async ({ page }, info) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Social/ }).click();
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();

  if (info.project.name === "mobile-landscape") {
    await expect(
      page.getByRole("dialog", { name: "Rotate to portrait" }),
    ).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
  }

  const composer = page.getByRole("dialog", { name: "New message" });
  await expect(composer).toBeVisible();
  await expect(composer.getByText("leeyihong03@gmail.com")).toBeVisible();
  await expect(composer.getByLabel("Your email")).toBeVisible();

  await composer.getByRole("button", { name: "Close message" }).click();
  await expect(composer).toBeHidden();
});

test("python files highlight and link out safely", async ({ page }) => {
  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  await explorer.getByRole("button", { name: /health_check\.py/ }).click();
  await expect(page.locator('pre[data-highlighted="python"]')).toBeVisible();

  const status = page.getByRole("link", { name: /status\.example\.com/ });
  await expect(status).toBeVisible();
  await expect(status).toHaveAttribute("target", "_blank");
});

test("intro video autoplays once and offers a replay", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "video is checked on desktop");

  await page.goto("/");
  const video = page.locator("video");
  await expect(video).toBeVisible();
  expect(await video.evaluate((element) => (element as HTMLVideoElement).autoplay)).toBe(true);
  expect(await video.evaluate((element) => (element as HTMLVideoElement).loop)).toBe(false);
  expect(await video.evaluate((element) => (element as HTMLVideoElement).muted)).toBe(true);
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime))
    .toBeGreaterThan(0);

  await page.getByRole("button", { name: "Unmute intro video" }).click();
  expect(await video.evaluate((element) => (element as HTMLVideoElement).muted)).toBe(false);
  await expect(
    page.getByRole("button", { name: "Mute intro video" }),
  ).toBeVisible();

  await video.evaluate((element) => {
    (element as HTMLVideoElement).currentTime = 7.9;
  });
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).ended)).toBe(true);
  const replay = page.getByRole("button", { name: "Replay intro video" });
  await expect(replay).toBeVisible();

  await replay.click();
  await expect.poll(() => video.evaluate((element) => (element as HTMLVideoElement).paused)).toBe(false);
});
