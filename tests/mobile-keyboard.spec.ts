import { test, expect } from "@playwright/test";

test("compose stays reachable and the welcome scrolls on mobile", async ({
  page,
}, info) => {
  test.skip(info.project.name === "desktop", "mobile only");

  await page.goto("/");
  await page.getByRole("button", { name: /Social/ }).click();
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();

  const message = page.getByRole("textbox", { name: "Message" });
  await message.focus();
  await expect(message).toBeInViewport();

  const canvas = page.getByTestId("editor-canvas");
  const dialog = page.getByRole("dialog", { name: "New message" });
  const frame = page.locator(".mail-frame");

  // The compose surface is a portrait UI. It lives in its own frame so the
  // editor stays landscape behind it.
  expect(await frame.evaluate((element) => element.parentElement === document.body)).toBe(
    true,
  );
  if (info.project.name === "mobile-portrait") {
    await expect
      .poll(() =>
        canvas.evaluate((element) => getComputedStyle(element).transform),
      )
      .not.toBe("none");
  }

  // Editor is landscape in both mobile orientations.
  expect(
    await canvas.evaluate((element) => {
      const el = element as HTMLElement;
      return el.offsetWidth > el.offsetHeight;
    }),
  ).toBe(true);

  // Gmail is portrait in its own coordinate space in both orientations.
  const logical = await dialog.evaluate((element) => {
    const el = element as HTMLElement;
    return { width: el.offsetWidth, height: el.offsetHeight };
  });
  expect(logical.height).toBeGreaterThan(logical.width);

  // On a landscape phone the portrait surface is rotated, so on screen it is
  // sideways — exactly the portrait view turned 90 degrees.
  if (info.project.name === "mobile-landscape") {
    await expect
      .poll(() => frame.evaluate((element) => getComputedStyle(element).transform))
      .not.toBe("none");
    const dialogBox = await dialog.boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(dialogBox!.width).toBeGreaterThan(dialogBox!.height);
  } else {
    const dialogBox = await dialog.boundingBox();
    expect(dialogBox).not.toBeNull();
    expect(dialogBox!.height).toBeGreaterThan(dialogBox!.width);
  }

  await page.getByRole("button", { name: "Close message" }).click();
  if (info.project.name === "mobile-portrait") {
    await expect
      .poll(() =>
        canvas.evaluate((element) => getComputedStyle(element).transform),
      )
      .not.toBe("none");
  }
  await page.getByRole("button", { name: "Open README" }).click();
  const pane = page.locator(".welcome-scroll");
  await pane.evaluate((element) => {
    element.scrollTop = element.scrollHeight;
  });
  await expect(page.getByRole("heading", { name: "Recent" })).toBeInViewport();
});

test("focused compose fields stay visible with the mobile keyboard open", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "mobile-portrait", "portrait mobile only");

  await page.goto("/");
  await page.getByRole("button", { name: /Social/ }).click();
  await page
    .getByRole("region", { name: "Source" })
    .getByRole("link", { name: /leeyihong03@gmail\.com/ })
    .click();

  // Chromium does not show a native keyboard, so shrink its visual viewport.
  await page.evaluate(() => {
    Object.defineProperty(window.visualViewport, "height", {
      configurable: true,
      value: 420,
    });
    window.visualViewport?.dispatchEvent(new Event("resize"));
  });
  await expect(page.locator("html")).toHaveClass(/keyboard-open/);
  await expect(page.locator(".rotate-cue-frame")).toBeHidden();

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
