import { test, expect } from "@playwright/test";

test("share preview metadata resolves to a real PNG", async ({ page, request }, info) => {
  test.skip(info.project.name !== "desktop", "metadata is checked once");

  await page.goto("/");
  const image = page.locator('meta[property="og:image"]');
  await expect(image).toHaveAttribute(
    "content",
    "https://portfolio.bytesbylyh.dev/og.png",
  );
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
    "content",
    "summary_large_image",
  );

  const response = await request.get("/og.png");
  expect(response.ok()).toBe(true);
  expect(response.headers()["content-type"]).toContain("image/png");
  const body = await response.body();
  expect(body.length).toBeGreaterThan(10_000);
  expect(body.subarray(1, 4).toString()).toBe("PNG");

  const icon = await request.get("/favicon-32.png");
  expect(icon.ok()).toBe(true);
  expect(icon.headers()["content-type"]).toContain("image/png");
});
