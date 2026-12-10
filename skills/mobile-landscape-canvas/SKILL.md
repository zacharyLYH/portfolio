---
name: mobile-landscape-canvas
description: Rotate a fixed-size app canvas to stay landscape on mobile portrait viewports. Use when implementing or debugging responsive editor layouts that must keep a landscape composition while the phone is portrait.
---

# Mobile landscape canvas

Goal: in a portrait viewport, lay the app out as landscape (e.g. 844×390) and rotate it to fill the screen. In landscape, show it head-on.

## Pattern

```css
@media (orientation: portrait) and (max-width: 900px) {
  .canvas {
    position: fixed;
    top: 50%;
    left: 50%;
    width: 100dvh;  /* layout width = viewport height */
    height: 100dvw; /* layout height = viewport width */
    transform: translate(-50%, -50%) rotate(90deg);
    transform-origin: center;
  }
}
```

Use `dvh`/`dvw`, not `vh`/`vw`, so browser chrome and visual-viewport changes are picked up.

## Sharp edges

- Do NOT center an oversized canvas with CSS grid `place-items: center`. The implicit grid track expands to the child's width, so the child starts at `x: 0`; rotating then leaves the canvas offset by roughly half its width. Use `position: fixed` + `top/left: 50%` + `translate(-50%, -50%) rotate(90deg)` instead.
- Put the rotate cue outside the canvas. It must stay upright, so it cannot inherit the canvas transform.
- Test the *visual* bounding rect, not just `clientWidth/clientHeight`. In portrait you want `visualX === 0`, `visualY === 0`, `visualWidth === innerWidth`, `visualHeight === innerHeight` while `clientWidth > clientHeight`.
- The layout height on phones is the viewport width (~390px), which is short. Compact padding or use a container query on content height (e.g. `@container (max-height: 360px)`) so primary actions stay above the fold.

## Verify (Playwright)

```ts
const box = await page.locator(".canvas").evaluate((el) => {
  const rect = el.getBoundingClientRect();
  return {
    layout: [el.clientWidth, el.clientHeight],
    visual: [rect.x, rect.y, rect.width, rect.height],
    transform: getComputedStyle(el).transform,
  };
});
```

Run at portrait (390×844) and landscape (844×390). Portrait expects a rotation matrix and a viewport-filling visual box; landscape expects `transform: none`.
