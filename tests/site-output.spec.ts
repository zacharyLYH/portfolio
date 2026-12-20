import { test, expect } from "@playwright/test";

test("sitemap and writings index include generated routes", async (
  { request },
  info,
) => {
  test.skip(info.project.name !== "desktop", "checked once on desktop");

  const sitemapResponse = await request.get("/sitemap.xml");
  expect(sitemapResponse.ok()).toBeTruthy();
  const sitemap = await sitemapResponse.text();
  expect(sitemap).toContain("https://portfolio.bytesbylyh.dev/");
  expect(sitemap).toContain("https://portfolio.bytesbylyh.dev/about");
  expect(sitemap).toContain(
    "https://portfolio.bytesbylyh.dev/projects/burrow-ai",
  );
  expect(sitemap).toContain(
    "https://portfolio.bytesbylyh.dev/writings/hello-world",
  );
  expect(sitemap).not.toContain(
    "https://portfolio.bytesbylyh.dev/writings/hello-world.md",
  );

  const indexResponse = await request.get("/writings.index.json");
  expect(indexResponse.ok()).toBeTruthy();
  const writingsIndex = (await indexResponse.json()) as {
    files: Array<{ path: string; title: string }>;
  };
  expect(writingsIndex.files).toContainEqual(
    expect.objectContaining({
      path: "hello-world.md",
      title: "Hello, writings",
    }),
  );
});

test("writing routes ship share metadata and raw Markdown", async (
  { request },
  info,
) => {
  test.skip(info.project.name !== "desktop", "checked once on desktop");

  const shellResponse = await request.get("/writings/hello-world");
  expect(shellResponse.ok()).toBeTruthy();
  expect(shellResponse.headers()["content-type"]).toContain("text/html");
  const writingShell = await shellResponse.text();
  expect(writingShell).toContain("<title>Hello, writings · Zachary Lee</title>");
  expect(writingShell).toContain(
    '<meta property="og:type" content="article" />',
  );
  expect(writingShell).toContain(
    '<meta property="og:url" content="https://portfolio.bytesbylyh.dev/writings/hello-world" />',
  );
  expect(writingShell).toContain(
    '<link rel="canonical" href="https://portfolio.bytesbylyh.dev/writings/hello-world" />',
  );

  const markdownResponse = await request.get("/writings/hello-world.md");
  expect(markdownResponse.ok()).toBeTruthy();
  expect(markdownResponse.headers()["content-type"]).toContain("text/markdown");
  expect(markdownResponse.headers()["cache-control"]).toContain("no-store");
  expect((await markdownResponse.text()).startsWith("# Hello, writings")).toBe(
    true,
  );
});
