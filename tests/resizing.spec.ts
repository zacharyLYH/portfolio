import { test, expect } from "@playwright/test";

test("terminal resizes vertically on desktop", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");

  const terminal = page.getByRole("region", { name: "Terminal" });
  const before = await terminal.boundingBox();
  const handle = await page
    .getByRole("separator", { name: "Resize terminal" })
    .boundingBox();
  expect(before).not.toBeNull();
  expect(handle).not.toBeNull();

  await page.mouse.move(handle!.x + 120, handle!.y + 2);
  await page.mouse.down();
  await page.mouse.move(handle!.x + 120, handle!.y - 68, { steps: 5 });
  await page.mouse.up();

  const after = await terminal.boundingBox();
  expect(after!.height).toBeGreaterThan(before!.height + 30);
});

test("explorer and preview panels are resizable", async ({ page }, info) => {
  test.skip(info.project.name === "mobile-portrait", "rotated canvas");

  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  const explorerBefore = await explorer.boundingBox();
  const explorerHandle = await page
    .getByRole("separator", { name: "Resize explorer" })
    .boundingBox();
  expect(explorerBefore).not.toBeNull();
  expect(explorerHandle).not.toBeNull();

  await page.mouse.move(explorerHandle!.x + 2, explorerHandle!.y + 120);
  await page.mouse.down();
  await page.mouse.move(explorerHandle!.x + 52, explorerHandle!.y + 120, {
    steps: 5,
  });
  await page.mouse.up();

  const explorerAfter = await explorer.boundingBox();
  expect(explorerAfter!.width).toBeGreaterThan(explorerBefore!.width + 30);

  await page.getByRole("button", { name: /View projects/ }).click();
  await expect(page.locator('pre[data-highlighted="markdown"]')).toBeVisible();

  const source = page.getByRole("region", { name: "Source" });
  const sourceBefore = await source.boundingBox();
  const previewHandle = await page
    .getByRole("separator", { name: "Resize preview" })
    .boundingBox();
  expect(sourceBefore).not.toBeNull();
  expect(previewHandle).not.toBeNull();

  await page.mouse.move(previewHandle!.x + 2, previewHandle!.y + 120);
  await page.mouse.down();
  await page.mouse.move(previewHandle!.x + 82, previewHandle!.y + 120, {
    steps: 5,
  });
  await page.mouse.up();

  const sourceAfter = await source.boundingBox();
  expect(sourceAfter!.width).toBeGreaterThan(sourceBefore!.width + 30);
});
