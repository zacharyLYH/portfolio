import { test, expect } from "@playwright/test";

test("explorer keeps expanded folders after hiding and showing it", async ({
  page,
}) => {
  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  const activityBar = page.getByRole("navigation", { name: "Activity bar" });
  const projectsFolder = explorer.getByRole("button", {
    name: "projects",
    exact: true,
  });
  const burrowFile = explorer.getByRole("button", { name: /burrow-ai\.md/ });

  await projectsFolder.click();
  await expect(burrowFile).toBeVisible();

  await activityBar.getByRole("button", { name: "Hide explorer" }).click();
  await expect(explorer).toBeHidden();
  await activityBar.getByRole("button", { name: "Show explorer" }).click();

  await expect(burrowFile).toBeVisible();

  await page.keyboard.press("Control+f");
  await expect(burrowFile).toBeHidden();
  await activityBar.getByRole("button", { name: "Show explorer" }).click();

  await expect(burrowFile).toBeVisible();
});

test("rotated mobile explorer resizer follows the visible handle", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile-portrait", "rotated layout only");

  await page.goto("/");

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  const widthBefore = await explorer.evaluate(
    (element) => element.clientWidth,
  );
  const handle = await page
    .getByRole("separator", { name: "Resize explorer" })
    .boundingBox();
  expect(handle).not.toBeNull();

  const centerX = handle!.x + handle!.width / 2;
  const centerY = handle!.y + handle!.height / 2;
  await page.mouse.move(centerX, centerY);
  await page.mouse.down();
  await page.mouse.move(centerX, centerY + 52, { steps: 5 });
  await page.mouse.up();

  const widthAfter = await explorer.evaluate((element) => element.clientWidth);
  expect(widthAfter).toBeGreaterThan(widthBefore + 30);
});

test("intro video offers play when it cannot start", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "video is checked on desktop");

  await page.route("**/intro.mp4", (route) => route.abort());
  await page.goto("/");

  await expect(
    page.getByRole("button", { name: "Play intro video" }),
  ).toBeVisible();
});
