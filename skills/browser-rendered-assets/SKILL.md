---
name: browser-rendered-assets
description: Generate social share images, PNG app icons, and short demo videos from HTML/CSS using Playwright. Use when a repo needs branded assets or a fake demo clip and there is no image/video design tool.
---

# Browser-rendered assets

Render HTML with Playwright, screenshot it, and let ffmpeg encode video. Good for
static OG images, favicons with emoji/SVG, and short motion clips that make a UI
feel real without shipping a video editor.

## Prerequisites

- `@playwright/test` is in the repo and Chromium is installed.
- `ffmpeg` is available.

## Social image (1200×630)

1. Build the layout as an HTML string in a throwaway `.mjs` script.
2. `page.setContent(html)` with viewport `{ width: 1200, height: 630 }`.
3. `await page.evaluate(() => document.fonts.ready)` before screenshotting.
4. `await page.screenshot({ path: "public/og.png" })`.
5. Add absolute `og:image` / `twitter:image` meta tags. Crawlers do not resolve
   relative URLs, and most do not support SVG previews.

Keep the title and tagline inside the top 400px. Check the output visually: a
flex column with `margin-top: auto` will happily push content past the canvas.

## PNG icons from an SVG

```js
const icon = readFileSync("public/favicon.svg", "utf8");
await page.setContent(`<style>html,body{margin:0;width:512px;height:512px;background:transparent}svg{display:block;width:512px;height:512px}</style>${icon.replace("<svg ", '<svg width="512" height="512" ')}`);
await page.screenshot({ path: "public/icon-512.png", omitBackground: true });
```

Then resize with `sips -z 180 180` (macOS) or `ffmpeg -i ... -vf scale=180:180`.
Ship PNG fallbacks next to the SVG; link previews and some platforms reject SVG.

## Short demo video from CSS animations

Homebrew ffmpeg usually lacks `drawtext`, so do not build text in ffmpeg. Render
the whole scene in HTML instead.

1. Define every animation in CSS and pause it globally:
   `* { animation-play-state: paused !important; }`
2. For each frame, set the timeline explicitly:
   ```js
   for (const animation of document.getAnimations()) {
     animation.currentTime = frame / fps * 1000;
   }
   await page.screenshot({ path: `frames/frame-${i}.png` });
   ```
3. Encode:
   ```sh
   ffmpeg -framerate 25 -i frames/frame-%03d.png \
     -c:v libx264 -crf 21 -pix_fmt yuv420p -movflags +faststart -an public/intro.mp4
   ```
4. Export a poster frame (`page.screenshot({ path: "public/intro-poster.jpg", type: "jpeg" })`).
5. Use `<video autoPlay muted playsInline>` and omit `loop`. Verify with
   `video.evaluate(v => ({ paused: v.paused, loop: v.loop, ended: v.ended }))`.

25fps for 8s = 200 screenshots and takes roughly 15–30s locally. Keep clips
under ~10s and ~500KB.
