import { test, expect } from "@playwright/test";

test("welcome lists recent writings and opens one", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Writings", exact: true }),
  ).toBeVisible();

  await page.getByRole("button", { name: /Hello, writings/ }).click();

  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/writings/hello-world");
  await expect(
    page.getByRole("navigation", { name: "Open editors" }).getByRole("button", {
      name: "hello-world.md",
      exact: true,
    }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("region", { name: "Source" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Source|Preview/ })).toHaveCount(
    0,
  );
});

test("writings folder in explorer loads lazily and opens a post", async ({
  page,
}) => {
  const writingContentRequests: string[] = [];
  page.on("request", (request) => {
    if (/\/writings\/[^?]+\.md\?/.test(request.url())) {
      writingContentRequests.push(request.url());
    }
  });

  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();
  expect(writingContentRequests).toHaveLength(0);

  const explorer = page.getByRole("complementary", { name: "Explorer" });
  const writingsFolder = explorer.getByRole("button", {
    name: "writings",
    exact: true,
  });
  await expect(writingsFolder).toBeVisible();
  await expect(
    explorer.getByRole("button", { name: "hello-world.md", exact: true }),
  ).toHaveCount(0);
  await expect(
    explorer.getByRole("button", { name: /burrow-ai\.md/ }),
  ).toHaveCount(0);
  await expect(
    explorer.getByRole("button", { name: /radical-thinkers\.md/ }),
  ).toHaveCount(0);
  await expect(
    page
      .getByRole("navigation", { name: "Activity bar" })
      .getByRole("button", { name: "Writings" }),
  ).toHaveCount(0);

  await writingsFolder.click();
  await explorer
    .getByRole("button", { name: "hello-world.md", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/writings/hello-world");
  expect(writingContentRequests.length).toBeGreaterThan(0);
  expect(writingContentRequests[0]).toContain("/writings/hello-world.md?_=");
});

test("search includes writings", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Hi, I'm Zachary/i }),
  ).toBeVisible();

  await page.keyboard.press("Control+f");
  const searchInput = page.getByRole("textbox", { name: "Search files" });
  await searchInput.fill("cached copy");

  await page
    .getByRole("button", { name: /writings\/hello-world\.md line/ })
    .click();

  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/writings/hello-world");
});

test("direct writing URL restores the post without browser cache", async ({
  page,
}) => {
  const writingResponsePromise = page.waitForResponse((response) =>
    /\/writings\/hello-world\.md\?/.test(response.url()),
  );

  await page.goto("/writings/hello-world");
  await expect(
    page.getByRole("heading", { name: "Hello, writings" }),
  ).toBeVisible();
  await expect(page).toHaveURL("/writings/hello-world");

  const writingResponse = await writingResponsePromise;
  expect(writingResponse.headers()["cache-control"]).toContain("no-store");

  expect(
    await page.evaluate(async () => ({
      localStorageEntries: localStorage.length,
      sessionStorageEntries: sessionStorage.length,
      cacheNames: (await caches.keys()).length,
    })),
  ).toEqual({
    localStorageEntries: 0,
    sessionStorageEntries: 0,
    cacheNames: 0,
  });
});
