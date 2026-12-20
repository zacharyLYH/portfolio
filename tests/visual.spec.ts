import { test, expect, type Page } from "@playwright/test";

test.skip(
  process.platform !== "linux",
  "visual baselines target the Linux CI image",
);

test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
});

async function waitForTerminal(page: Page, project: string) {
  if (project === "desktop") {
    await expect(page.getByRole("region", { name: "Terminal" })).toBeVisible();
  }
}

test("welcome matches the approved layout", async ({ page }, info) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: /Social/ })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Writings", exact: true }),
  ).toBeVisible();
  await waitForTerminal(page, info.project.name);
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot("welcome.png");
});

test("project file view matches the approved layout", async ({ page }, info) => {
  await page.goto("/");
  await waitForTerminal(page, info.project.name);
  await page.getByRole("button", { name: /View projects/ }).click();
  await expect(page.getByText("BurrowAI", { exact: false }).first()).toBeVisible();
  await expect(page.locator('pre[data-highlighted="markdown"]')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot("project.png");
});

test("writing view matches the approved layout", async ({ page }) => {
  await page.goto("/writings/hello-world");
  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot("writing.png");
});

test("writings folder matches the approved layout", async ({
  page,
}, info) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Writings", exact: true }),
  ).toBeVisible();
  await waitForTerminal(page, info.project.name);

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  await explorer
    .getByRole("button", { name: "writings", exact: true })
    .click();
  await expect(
    explorer.getByRole("button", { name: "hello-world.md", exact: true }),
  ).toBeVisible();
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot("writings-folder.png");
});

test("email opens the approved composition state", async ({ page }, info) => {
  await page.goto("/");
  await waitForTerminal(page, info.project.name);
  await page.getByRole("button", { name: /Social/ }).click();
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();

  if (info.project.name === "mobile-landscape") {
    await expect(
      page.getByRole("dialog", { name: "Rotate to portrait" }),
    ).toBeVisible();
  } else {
    await expect(page.getByRole("dialog", { name: "New message" })).toBeVisible();
  }
  await page.evaluate(() => document.fonts.ready);

  await expect(page).toHaveScreenshot("mail.png");
});

test.describe("no-js fallback", () => {
  test.use({ javaScriptEnabled: false });

  test("semantic intro matches the approved layout", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await expect(page).toHaveScreenshot("nojs.png");
  });
});
