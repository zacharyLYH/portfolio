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

test("orientation prompt appears only in narrow portrait", async ({ page }, info) => {
  await page.goto("/");

  const prompt = page.locator(".orientation-prompt");
  if (info.project.name === "mobile-portrait") {
    await expect(prompt).toBeVisible();
    await expect(page.locator(".orientation-prompt-phone")).toHaveCSS(
      "animation-name",
      "cue-phone-tilt",
    );
    await expect(prompt).toHaveCSS("animation-name", "none");
    await expect(prompt).toHaveCSS("background-image", "none");
    await expect(prompt).toHaveCSS("border-top-width", "1px");
    await expect(page.getByText(/Portrait Orientation Lock/)).toBeVisible();
  } else {
    await expect(prompt).toBeHidden();
  }
});
