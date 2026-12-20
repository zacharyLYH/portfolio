import { test, expect } from "@playwright/test";

test("opening files mirrors the URL and back/forward works", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();

  await page.getByRole("button", { name: /View projects/ }).click();
  await expect(page.getByText("BurrowAI", { exact: false }).first()).toBeVisible();
  await expect(page).toHaveURL("/projects/burrow-ai");

  await page.goBack();
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  await expect(page).toHaveURL("/");

  await page.goForward();
  await expect(page.getByText("BurrowAI", { exact: false }).first()).toBeVisible();
  await expect(page).toHaveURL("/projects/burrow-ai");
});

test("closing the active tab returns to the previous URL", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: /View projects/ }).click();
  await expect(page).toHaveURL("/projects/burrow-ai");

  await page.getByRole("button", { name: "Close burrow-ai.md" }).click();
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  await expect(page).toHaveURL("/");
});

test("deep links restore portfolio and writing pages", async ({ page }) => {
  await page.goto("/about");
  await expect(
    page.getByRole("heading", { name: "About", exact: true }),
  ).toBeVisible();
  await expect(page).toHaveURL("/about");

  await page.goto("/writings/hello-world");
  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/writings/hello-world");
});

test("unknown routes fall back to home", async ({ page }) => {
  await page.goto("/not-a-route");
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  await expect(page).toHaveURL("/");
});
