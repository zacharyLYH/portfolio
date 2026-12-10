import { test, expect } from "@playwright/test";
import { gzipSync } from "node:zlib";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const output = "artifacts/metrics";

type LayoutShiftEntry = PerformanceEntry & {
  value: number;
  hadRecentInput: boolean;
};

test("runtime metrics stay within budgets", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /Hi, I'm Zachary/i })).toBeVisible();

  const perf = await page.evaluate(async () => {
    const lcp = await new Promise<number>((resolve) => {
      if (!("PerformanceObserver" in window)) {
        resolve(0);
        return;
      }
      const observer = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        if (entries.length > 0) {
          observer.disconnect();
          resolve(entries[entries.length - 1].startTime);
        }
      });
      try {
        observer.observe({ type: "largest-contentful-paint", buffered: true });
      } catch {
        resolve(0);
        return;
      }
      window.setTimeout(() => {
        observer.disconnect();
        resolve(0);
      }, 2000);
    });

    const cls = await new Promise<number>((resolve) => {
      let total = 0;
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as LayoutShiftEntry[]) {
          if (!entry.hadRecentInput) {
            total += entry.value;
          }
        }
      });
      try {
        observer.observe({ type: "layout-shift", buffered: true });
      } catch {
        resolve(0);
        return;
      }
      window.setTimeout(() => {
        observer.disconnect();
        resolve(total);
      }, 1200);
    });

    const navigation = performance.getEntriesByType(
      "navigation",
    )[0] as PerformanceNavigationTiming | undefined;

    return {
      lcpMs: Math.round(lcp),
      cls: Number(cls.toFixed(4)),
      domContentLoadedMs: Math.round(navigation?.domContentLoadedEventEnd ?? 0),
      loadMs: Math.round(navigation?.loadEventEnd ?? 0),
    };
  });

  const interactionMs = await page.evaluate(async () => {
    const buttons = Array.from(document.querySelectorAll("button"));
    const target = buttons.find((button) =>
      button.textContent?.includes("View projects"),
    );
    if (!target) {
      return -1;
    }
    const start = performance.now();
    target.click();
    await new Promise<void>((resolve) => {
      requestAnimationFrame(() => resolve());
    });
    return Math.round(performance.now() - start);
  });

  await expect(page.getByText("Atlas Dashboard", { exact: false }).first()).toBeVisible();
  expect(perf.lcpMs).toBeGreaterThan(0);
  expect(perf.lcpMs).toBeLessThanOrEqual(1500);
  expect(perf.cls).toBeLessThanOrEqual(0.1);
  expect(interactionMs).toBeGreaterThanOrEqual(0);
  expect(interactionMs).toBeLessThanOrEqual(100);

  await mkdir(output, { recursive: true });
  await writeFile(
    `${output}/${info.project.name}.json`,
    JSON.stringify(
      {
        scenario: info.project.name,
        viewport: info.project.use.viewport,
        interactionMs,
        ...perf,
      },
      null,
      2,
    ),
  );
});

test("initial transfer stays within budgets", async ({ request }, info) => {
  test.skip(info.project.name !== "desktop", "checked once on desktop profile");

  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();

  const html = await readFile("dist/index.html", "utf8");
  const initial = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g)]
    .map((match) => join("dist", match[1]));
  let js = 0;
  let css = 0;
  let total = 0;

  for (const file of initial) {
    const size = gzipSync(await readFile(file)).byteLength;
    total += size;
    if (file.endsWith(".js")) {
      js += size;
    }
    if (file.endsWith(".css")) {
      css += size;
    }
  }

  expect(js).toBeLessThanOrEqual(110 * 1024);
  expect(css).toBeLessThanOrEqual(30 * 1024);
  expect(total).toBeLessThanOrEqual(200 * 1024);

  await mkdir(output, { recursive: true });
  await writeFile(
    `${output}/transfer.json`,
    JSON.stringify(
      {
        jsGzipBytes: js,
        cssGzipBytes: css,
        totalGzipBytes: total,
        jsGzipKb: Number((js / 1024).toFixed(1)),
        cssGzipKb: Number((css / 1024).toFixed(1)),
        totalGzipKb: Number((total / 1024).toFixed(1)),
      },
      null,
      2,
    ),
  );
});
