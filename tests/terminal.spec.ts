import { test, expect } from "@playwright/test";

test("terminal accepts typing and offers slash commands", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");
  const terminal = page.getByRole("region", { name: "Terminal" });
  const input = terminal.getByRole("textbox", { name: "Terminal command" });

  await expect(input).toBeFocused();
  await expect(terminal.getByRole("button", { name: "Run" })).toHaveCount(0);
  await page.keyboard.type("/");
  const list = terminal.getByRole("listbox");
  await expect(list).toBeVisible();
  await expect(terminal.getByRole("option", { name: /readme/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  await input.press("ArrowDown");
  await expect(terminal.getByRole("option", { name: /about/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  for (let index = 0; index < 6; index += 1) {
    await input.press("ArrowDown");
  }
  await expect(terminal.getByRole("option", { name: /clear/ })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(await list.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);

  await input.fill("/readme");
  await input.press("Enter");
  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();
  await input.fill("/projects");
  await input.press("Enter");
  await expect(page.getByText("projects/atlas-dashboard.md")).toBeVisible();

  const blockCaret = await input.evaluate((element) =>
    CSS.supports("caret-shape", "block")
      ? getComputedStyle(element).getPropertyValue("caret-shape") === "block"
      : true,
  );
  expect(blockCaret).toBe(true);
});

test("typing slash anywhere refocuses the terminal command input", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await expect(input).toBeFocused();
  await input.evaluate((element) => element.blur());
  await expect(input).not.toBeFocused();

  await page.keyboard.press("/");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("/");
  await expect(page.getByRole("listbox", { name: "Command recommendations" })).toBeVisible();
});

test("long terminal output follows the scroll", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Terminal command" });
  const log = page.getByRole("log", { name: "Command history" });
  for (let index = 0; index < 24; index += 1) {
    await input.fill("help");
    await input.press("Enter");
  }

  await expect
    .poll(() =>
      log.evaluate(
        (element) => element.scrollHeight - element.scrollTop - element.clientHeight,
      ),
    )
    .toBeLessThanOrEqual(2);
});

test("Claude command runs the gag and Ctrl+C returns to the terminal", async ({
  page,
}, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");
  const input = page.getByRole("textbox", { name: "Terminal command" });
  await input.fill("/claude");
  await input.press("Enter");

  const message = page.getByRole("textbox", { name: "Message Claude" });
  await expect(message).toBeFocused();
  await message.fill("Tell me about your projects");
  await message.press("Enter");
  await expect(page.getByText("Discombobulating your request…")).toBeVisible();
  await expect(page.getByText("Hah! You wish. 😂")).toBeVisible({ timeout: 10_000 });

  await page.getByRole("button", { name: "Add context" }).click();
  await expect(message).not.toBeFocused();
  await page.keyboard.press("Control+c");
  const terminalInput = page.getByRole("textbox", { name: "Terminal command" });
  await expect(terminalInput).toBeFocused();
  await expect(page.getByText("Returned to terminal.")).toBeVisible();
});

test("dino command is available online and offline", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "terminal is desktop only");

  await page.goto("/");
  const terminal = page.getByRole("region", { name: "Terminal" });
  const input = terminal.getByRole("textbox", { name: "Terminal command" });
  await input.fill("/");
  await expect(terminal.getByRole("option", { name: /dino/ })).toBeVisible();
  await page.context().setOffline(true);
  await expect(terminal.getByRole("option", { name: /dino/ })).toBeVisible();
  await input.fill("/dino");
  await input.press("Enter");
  await expect(page.getByText("OFFLINE RUNNER")).toBeVisible();
  await expect(page.locator("canvas")).toBeVisible();

  await page.keyboard.press("Control+c");
  await expect(input).toBeFocused();
  await expect(page.getByText("Returned to terminal.")).toBeVisible();
});
