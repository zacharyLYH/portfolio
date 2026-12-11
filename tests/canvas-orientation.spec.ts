import { test, expect } from "@playwright/test";

test("editor canvas stays landscape in every scenario", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();

  const layout = await page.getByTestId("editor-canvas").evaluate((element) => {
    const box = element.getBoundingClientRect();
    return {
      layoutWidth: element.clientWidth,
      layoutHeight: element.clientHeight,
      transform: getComputedStyle(element).transform,
      visualX: Math.round(box.x),
      visualY: Math.round(box.y),
      visualWidth: Math.round(box.width),
      visualHeight: Math.round(box.height),
    };
  });

  expect(layout.layoutWidth).toBeGreaterThan(layout.layoutHeight);

  if (info.project.name === "mobile-portrait") {
    expect(layout.transform).not.toBe("none");
    expect(layout.visualX).toBe(0);
    expect(layout.visualY).toBe(0);
    expect(layout.visualWidth).toBe(info.project.use.viewport?.width);
    expect(layout.visualHeight).toBe(info.project.use.viewport?.height);
  } else {
    expect(layout.transform).toBe("none");
  }
});

test("rotate cue appears only in narrow portrait", async ({ page }, info) => {
  await page.goto("/");

  const cue = page.locator(".rotate-cue");
  if (info.project.name === "mobile-portrait") {
    await expect(cue).toBeVisible();
    await expect(page.locator(".rotate-cue-phone")).toHaveCSS(
      "animation-name",
      "cue-phone-tilt",
    );
    await expect(page.locator(".rotate-cue-frame")).toHaveCSS(
      "animation-name",
      "rainbow-orbit",
    );
    await expect(page.getByText(/Portrait Orientation Lock/)).toBeVisible();
  } else {
    await expect(cue).toBeHidden();
  }
});
