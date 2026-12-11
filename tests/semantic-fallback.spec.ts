import { test, expect } from "@playwright/test";

test("intro stays readable without JavaScript", async ({ browser }, info) => {
  test.skip(info.project.name !== "desktop", "checked once on desktop profile");

  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Zachary Lee", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Projects" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Social" })).toBeVisible();
  await expect(
    page
      .getByRole("navigation", { name: "Portfolio sections" })
      .getByRole("link", { name: "Resume" }),
  ).toBeVisible();
  await expect(
    page.getByText("Product-minded engineer building AI-native products"),
  ).toBeVisible();

  await context.close();
});
