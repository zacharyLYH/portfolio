import { test, expect } from "@playwright/test";

test("explorer exposes the portfolio tree", async ({ page }) => {
  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  await expect(explorer).toBeVisible();
  await expect(explorer.getByRole("button", { name: /README\.md/ })).toBeVisible();
  await expect(explorer.getByRole("button", { name: /about\.md/ })).toBeVisible();
  await expect(explorer.getByRole("button", { name: /social\.ts/ })).toBeVisible();

  const projects = explorer.getByRole("button", { name: "projects", exact: true });
  await expect(explorer.getByRole("button", { name: /atlas-dashboard\.md/ })).toBeVisible();
  await projects.click();
  await expect(explorer.getByRole("button", { name: /atlas-dashboard\.md/ })).toBeHidden();
  await projects.click();
  await expect(explorer.getByRole("button", { name: /atlas-dashboard\.md/ })).toBeVisible();
});

test("activity bar toggles the explorer", async ({ page }) => {
  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  const activityBar = page.getByRole("navigation", { name: "Activity bar" });

  await expect(explorer).toBeVisible();
  await explorer.getByRole("button", { name: "Hide explorer" }).click();
  await expect(explorer).toBeHidden();

  await activityBar.getByRole("button", { name: "Show explorer" }).click();
  await expect(explorer).toBeVisible();
});

test("tabs open, activate, and close with the x button", async ({ page }) => {
  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  await explorer.getByRole("button", { name: /about\.md/ }).click();

  const tabBar = page.getByRole("navigation", { name: "Open editors" });
  const tab = tabBar.getByRole("button", { name: "about.md", exact: true });
  await expect(tab).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "About" })).toBeVisible();

  await page.getByRole("button", { name: "Close about.md" }).click();
  await expect(tab).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();

  await page.getByRole("button", { name: "Close README.md" }).click();
  await expect(page.getByText("No editors open.")).toBeVisible();
});

test("global search finds content and opens a file", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Control+f");
  const input = page.getByRole("textbox", { name: "Search files" });
  await expect(input).toBeVisible();

  await input.fill("Atlas");
  await page
    .getByRole("button", { name: "projects/atlas-dashboard.md line 1" })
    .click();

  await expect(page.getByRole("heading", { name: "Atlas Dashboard" })).toBeVisible();
});

test("status bar shows editor state", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("main", { name: "Editor" })).toBeVisible();
  const status = page.getByRole("contentinfo");
  await expect(status).toContainText("main");
  await expect(status).toContainText("Markdown");
});
