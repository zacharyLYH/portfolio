# Code Editor Portfolio

**Status:** Draft · **Owner:** Zac · **Updated:** 2026-12-10

## Product

A fast, self-hosted, single-page portfolio presented as a scripted code editor inspired by VS Code. All sections are files in one workspace; selecting a file changes editor state. No routes, backend, real filesystem, or code execution.

Visitors should quickly understand who Zac is, see relevant work, and find contact details. The editor metaphor should add delight without hiding content or requiring editor knowledge.

## Glossary

- **Desktop:** the desktop layout, with the editor displayed head-on in the available wide viewport.
- **Mobile portrait:** the phone/browser viewport is taller than it is wide. The editor canvas is rotated 90 degrees and still looks landscape.
- **Mobile landscape:** the phone/browser viewport is wider than it is tall. The editor canvas is displayed head-on and looks landscape.
- **Viewport orientation:** portrait or landscape orientation reported by the browser. This describes the available screen area, not the editor's visual orientation.
- **Editor orientation:** the visual orientation of the portfolio editor. On mobile it is always landscape, regardless of viewport orientation.
- **Editor / workspace:** the simulated code-editor interface that contains the Explorer, tabs, content area, and optional panels. “Editor” always means this portfolio interface, never VS Code itself.
- **Explorer:** the left-side file and folder navigation tree.
- **Editor tab:** an open portfolio file shown as a selectable tab. Closing a tab does not delete its content.
- **Bottom panel:** the resizable lower workspace area used by the terminal or other tools.
- **Mock terminal:** an optional portfolio-themed panel with curated commands and authored responses. It does not execute code or commands or claim to run a real project.
- **Mock content:** fictional placeholder portfolio information used during design and implementation; it must be replaced before publication.
- **Screenshot E2E check:** a browser-driven user flow that verifies behavior and saves screenshots of its visible end states.

Use “mobile portrait/landscape” only for the viewport/device state; use “editor stays landscape” for the visual canvas. Avoid saying the editor “rotates with the phone,” since its canvas changes transform to preserve the same landscape composition.

## Decisions

- **Stack:** Vite + React + TypeScript; static build served by a conventional web server. Use lightweight custom UI, not Monaco or a full editor library. React Compiler is optional optimization, not an SSG.
- **Content:** local structured data, initially fictional and clearly marked mock content. Replace mock data with Zac's facts later without rebuilding interaction behavior.
- **Workspace:** one editor workspace and one editor state; the active file is mirrored to the URL for shareable deep links. No separate route-driven pages.
- **Mobile:** editor canvas always appears landscape. In portrait, rotate and resize the editor canvas with CSS; in landscape, show it head-on. The viewport may resize, but the editor's visual orientation remains landscape. A floating, gently pulsing rotate cue encourages landscape; it does not block use. No continue-in-portrait option. Disable pulse for reduced motion.
- **Simulation:** terminal interactions are optional, authored, and clearly fictional. Never execute user input or imply real execution.
- **Content animation:** use flowcharts/decision diagrams only where they explain a particular idea better than prose. Provide text equivalents and respect reduced motion.

## File tree and content

- `README.md`: name, focus, short intro, project/social actions.
- `about.md`
- `experience/`: one Markdown-style file per role.
- `education/`: one Markdown-style file per qualification or learning entry.
- `projects/`: project case studies with problem, role, approach, and outcome.
- `writings/`: Markdown blog posts; nested folders mirror directly to URLs.
- `skills.json`: skills grouped with context.
- `social.ts`: real email and GitHub links presented as readable content.
- `scripts/`: optional portfolio-themed terminal interactions; no real demos are assumed.

Start with clearly fictional placeholder content in every section so layout and interactions can be completed without waiting for personal details. Keep the data replaceable. Do not publish fictional facts as Zac's history.

## Experience requirements

### Workspace

- Welcome view and Explorer are visible on desktop; welcome content immediately identifies Zac and links to Projects, Social, and recent writings.
- Explorer folders expand/collapse by pointer and keyboard. Selecting a file opens it without page navigation and mirrors it to the URL; opening that URL restores the file.
- Tabs can be opened and closed; closing the active tab selects a predictable neighbor or welcome view. Closing never deletes content.
- Sidebar and bottom panel have bounded, keyboard-accessible resize handles and close/reset controls.
- Editor zoom has in/out/reset controls; browser zoom remains untouched.
- All controls have visible labels/focus and work by keyboard, pointer, and touch.

### Portfolio content and special views

- Markdown files have a source/preview control. On wide screens preview may be split; on narrow screens it replaces source.
- Search covers all local portfolio content and writings; results show file and context and open the selected file. Writing search loads the writings lazily and never uses browser cache. Visible Search is required; `Ctrl/Cmd+Shift+F` may be supported. `Ctrl/Cmd+F` searches the current file without disrupting unrelated browser controls.
- The terminal offers curated commands (`help`, `whoami`, `about`, `projects`, `social`, and `clear`). File commands open portfolio content. Unknown commands return help; nothing is executed.
- Selected project stories may use an animated flowchart/decision diagram with a readable text equivalent and a skip/show-text action.
- Theme toggle supports system default. Command palette and other editor details are optional after core tasks.

### Mobile canvas

- Detect portrait/landscape viewport changes with CSS orientation queries or `matchMedia`; do not require device-motion permission or orientation locking.
- Portrait: rotate only the editor canvas 90 degrees; size it using swapped available viewport dimensions, center it, and account for safe areas/browser chrome.
- Landscape: remove the transform and display the same logical editor head-on.
- Recalculate after orientation, visual viewport, browser chrome, and virtual keyboard changes.
- Keep text and touch targets larger than desktop. Test file selection, scrolling, resizing, search, tabs, and terminal in both orientations.
- Show the floating rotate cue only on narrow touch devices in portrait. Keep it non-blocking and hide it in landscape.

### Quality constraints

- Core content is semantic HTML and remains readable if app JavaScript fails.
- Honor reduced motion; maintain color contrast; never use color as the only signal.
- No required remote assets, fonts, APIs, or runtime server.
- Measure performance from the first implementation task and enforce budgets on every task.
- Under local static hosting with zero artificial network delay and no external requests: initial JavaScript ≤110 KB gzip, initial CSS ≤30 KB gzip, total initial transfer ≤200 KB gzip.
- Use a fixed browser/device profile to record cold-load LCP, CLS, and core interaction response from the first task. Controlled targets: LCP ≤1.5s, CLS ≤0.1, core interaction response ≤100ms. These lab targets are regressions checks, not real-user guarantees.
- Production output runs from a plain static server.

## Verifiable task breakdown

The parent task is **Deliver the complete portfolio workspace**. Each child task below is one independently reviewable end-to-end slice. Stop decomposition here: each has a visible user outcome, bounded behavior, and screenshot-based acceptance. Use mock content throughout.

Every feature task implements and verifies its behavior in all three scenarios: desktop, mobile portrait viewport (rotated landscape editor), and mobile landscape viewport (head-on landscape editor). No task is desktop-only or reserves mobile for later. Each task runs its feature-specific browser E2E flow and saves screenshots in all three scenarios. Use a fixed browser/device profile, local static server, zero artificial network delay, and no external requests. Record transfer budgets and controlled performance metrics on every build. Include test command, measurements, and screenshot paths in the task result.

### T1 — Static app and welcome workspace

Create the Vite/React/TypeScript static app, semantic fallback content, editor frame, welcome file, and responsive Explorer shell. Establish the landscape canvas from day one: rotate it in mobile portrait and show it head-on in mobile landscape. Add fictional mock content, static build, baseline screenshots for all three scenarios, and performance measurement/budget checks.

**Verify:** serve the production build; load `/`; confirm identity, intro, Projects/Social actions, and editor shell. Capture desktop, narrow portrait, and mobile landscape initial states. Confirm the editor looks landscape in both mobile states and the intro remains readable with JavaScript disabled. Record transfer size, LCP, CLS, and interaction response.

### T2 — Workspace navigation and chrome

Add the complete mock file tree, folder disclosure, file selection, editor rendering, tab creation/close, predictable active-tab behavior, bounded sidebar/bottom-panel resizing, close/reset controls, status bar, and editor zoom in/out/reset. Implement each behavior for desktop and both mobile viewport orientations as it is added.

**Verify:** in all three scenarios, expand Experience, Education, and Projects; open/close tabs; resize panels by pointer, touch, and keyboard; close/reopen/reset panels; zoom in/out/reset without changing browser zoom. Capture default, content, tab-close, resized, and zoomed states in each scenario.

### T3 — Search and keyboard navigation

Add visible global search, local content indexing, result context, file navigation, Escape dismissal, keyboard focus, and optional shortcuts.

**Verify:** search for a known phrase in a non-open project/education file, open its result, search within current file, dismiss with Escape, and complete the flow keyboard-only. Repeat in all three scenarios; capture results and selected result in each.

### T4 — Markdown preview

Add source/preview behavior for desktop and both mobile viewport orientations: split where space allows and use a single-pane switch when needed.

**Verify:** open preview for a mock Markdown file, switch back to source, and confirm content matches in all three scenarios. Capture source and preview states for desktop, portrait, and landscape.

### T5 — Project diagram

Add one fictional project story with a decision diagram or flowchart, staged reveal, and equivalent text view.

**Verify:** open the project story in all three scenarios; play, skip, and show the text equivalent; test reduced motion. Capture diagram and text-equivalent states in each.

### T6 — Optional mock terminal

Prototype a portfolio-themed terminal panel with a small set of canned commands and fictional responses. This task is optional and should be dropped if it adds chrome without helping visitors understand the portfolio. Do not require a real code or project demo.

**Verify:** in all three scenarios, open the panel, invoke each supported canned response, resize and close it, and confirm unknown input cannot execute. Capture idle, response, and resized states. Label all output as simulated.

### T7 — Theme and site metadata

Add system-default theme and toggle, page title/description/social metadata, and favicon.

**Verify:** switch themes, reload under light and dark system preferences, and confirm metadata in the built HTML. Capture welcome and content states in both themes and all three scenarios.

### T8 — Accessibility review

Audit focus order, labels, keyboard operation, contrast, reduced motion, and semantic fallback content across desktop and both mobile orientations. Fix issues in the relevant feature implementation rather than creating a mobile-only follow-up.

**Verify:** keyboard-only E2E through navigation, search, and tabs (plus terminal if included); reduced-motion E2E; review at 320px portrait, phone landscape, tablet, and desktop. Capture welcome, search, and terminal if included.

### T9 — Performance and static release

Tune bundle/performance and verify the production output on a plain static server. Confirm the site needs no runtime server or external service.

**Verify:** build and serve production files statically; run welcome-to-project-to-social E2E in all three scenarios; record compressed JavaScript/CSS/total transfer and performance measurements against budgets; capture production welcome and project screenshots for desktop, portrait, and landscape.

## Completion criteria

- All nine tasks pass their browser E2E flows and screenshot checks in desktop, mobile portrait, and mobile landscape scenarios.
- Visitors can reach every core section by visible controls without shortcuts.
- Portfolio facts are mock-data-backed until Zac supplies real content; placeholders are visibly marked in development and excluded/replaced before publication.
- Mobile canvas remains visually landscape in portrait and landscape, with no blocking orientation prompt.
- No visitor input is executed; any simulated output is disclosed. The optional terminal may be omitted without blocking completion.
- The built site serves statically without a runtime app server.

## Open content decisions

- Final name/title/focus copy and selected projects with outcomes.
- Education entries and details.
- Which project ideas merit an animated diagram; whether a mock terminal adds value.
- Final theme and visual details.

## Technical references

- [React Compiler](https://react.dev/learn/react-compiler): optimization, not static site generation.
- [Vite static deployment](https://vite.dev/guide/static-deploy): static build output.
- [MDN orientation lock](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock): limited browser support; not required by this design.
