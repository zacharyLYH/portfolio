---
name: playwright-visual-baselines
description: Generate deterministic Playwright screenshot baselines for a Linux CI image without polluting host node_modules.
---

# Playwright visual baselines

Use this when screenshots must match CI, not the local mac.

## Rules

- Pick one platform. This repo targets Linux in `mcr.microsoft.com/playwright:v1.65.2-noble`.
- Keep the Playwright version aligned between `@playwright/test` and the Docker tag.
- `snapshotPathTemplate` should not include `{platform}`; the same baseline runs everywhere.
- Skip visual specs locally: `test.skip(process.platform !== "linux", "...")`.
- Generate only inside the CI container. Do not keep macOS baselines.

## Generate baselines

Use a named volume for `node_modules` so Linux binaries do not overwrite the host install:

```sh
docker run --rm \
  -v "$PWD":/work \
  -v portfolio_node_modules:/work/node_modules \
  -w /work \
  mcr.microsoft.com/playwright:v1.65.2-noble \
  bash -lc 'npm ci && npm run build && npx playwright test tests/visual.spec.ts --update-snapshots'
```

Run as root (the image default). `--user 1001` fails because the named volume belongs to root.

## CI

```yaml
container:
  image: mcr.microsoft.com/playwright:v1.65.2-noble
steps:
  - uses: actions/checkout@v4
  - run: npm ci
  - run: npm run test:e2e
```

Do not generate screenshots in CI. CI only compares.
