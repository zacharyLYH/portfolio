import { test, expect, type Page } from "@playwright/test";

async function clickEmailLink(page: Page) {
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();
}

async function openSocialEmail(page: Page) {
  await page.getByRole("button", { name: /Social/ }).click();
  await clickEmailLink(page);
}

test("compose opens upright while the editor stays landscape", async ({
  page,
}, info) => {
  test.skip(info.project.name === "desktop", "mobile only");

  await page.goto("/");
  await openSocialEmail(page);

  if (info.project.name === "mobile-landscape") {
    await expect(
      page.getByRole("dialog", { name: "Rotate to portrait" }),
    ).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
  }

  const dialog = page.getByRole("dialog", { name: "New message" });
  await expect(dialog).toBeVisible();

  // The editor canvas is landscape by layout, and is rotated to fit the
  // portrait screen.
  const canvas = page.getByTestId("editor-canvas");
  expect(
    await canvas.evaluate((element) => {
      const el = element as HTMLElement;
      return el.offsetWidth > el.offsetHeight;
    }),
  ).toBe(true);
  await expect
    .poll(() => canvas.evaluate((element) => getComputedStyle(element).transform))
    .not.toBe("none");

  // The compose card is portrait on screen.
  const box = await dialog.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.height).toBeGreaterThan(box!.width);

  await page.getByRole("button", { name: "Close message" }).click();
  await expect(
    page.getByRole("dialog", { name: "Rotate for a wider view" }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Open README" }).click();
  const pane = page.locator(".welcome-scroll");
  await pane.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(page.getByRole("heading", { name: "Recent" })).toBeInViewport();
});

test("landscape asks for portrait before composing", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-landscape", "landscape only");

  await page.goto("/");
  await openSocialEmail(page);

  const prompt = page.getByRole("dialog", { name: "Rotate to portrait" });
  await expect(prompt).toBeVisible();
  await expect(page.getByRole("dialog", { name: "New message" })).toHaveCount(0);

  await prompt.getByRole("button", { name: "Not now" }).click();
  await expect(prompt).toBeHidden();
  await expect(page.getByRole("dialog", { name: "New message" })).toHaveCount(0);

  await clickEmailLink(page);
  await expect(prompt).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("dialog", { name: "New message" })).toBeVisible();
});

test("rotating back to landscape keeps the draft", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile-portrait", "portrait start");

  await page.goto("/");
  await openSocialEmail(page);

  const dialog = page.getByRole("dialog", { name: "New message" });
  await dialog.getByRole("textbox", { name: "Subject" }).fill("Draft subject");

  await page.setViewportSize({ width: 844, height: 390 });
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("dialog", { name: "Rotate to portrait" }),
  ).toBeVisible();

  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("textbox", { name: "Subject" })).toHaveValue(
    "Draft subject",
  );
});

test("focused compose fields stay visible with the mobile keyboard open", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile-portrait", "portrait mobile only");

  await page.goto("/");
  await openSocialEmail(page);

  // Chromium does not show a native keyboard, so shrink its visual viewport.
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport, "height", {
      configurable: true,
      value: 420,
    });
    window.visualViewport?.dispatchEvent(new Event("resize"));
  });
  await expect(page.locator("html")).toHaveClass(/keyboard-open/);
  await expect(page.locator(".orientation-prompt")).toBeHidden();

  const dialog = page.getByRole("dialog", { name: "New message" });
  const email = dialog.getByRole("textbox", { name: "Your email" });
  await email.fill("person@example.com");
  await expect(email).toBeInViewport();

  const subject = dialog.getByRole("textbox", { name: "Subject" });
  await subject.fill("A subject while the keyboard is open");
  await expect(subject).toBeInViewport();

  const message = dialog.getByRole("textbox", { name: "Message" });
  await message.fill("A message that stays reachable.");
  await expect(message).toBeInViewport();
  const messageBox = await message.boundingBox();
  expect(messageBox).not.toBeNull();
  expect(messageBox!.y + messageBox!.height).toBeLessThanOrEqual(420);

  await page.getByRole("button", { name: "Close message" }).click();
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport, "height", {
      configurable: true,
      value: window.innerHeight,
    });
    window.visualViewport?.dispatchEvent(new Event("resize"));
  });
  await page.getByRole("button", { name: "Open README" }).click();
  const pane = page.locator(".welcome-scroll");
  await pane.hover();
  await page.mouse.wheel(0, 2000);
  await expect(page.getByRole("heading", { name: "Recent" })).toBeInViewport();
});
