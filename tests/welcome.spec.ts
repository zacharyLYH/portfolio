import { test, expect } from "@playwright/test";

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

test("email links open a closable compose card", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: /Social/ }).click();
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();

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
