# point-n-tell-ui

**Role:** Solo developer · **Year:** 2026 · [GitHub](https://github.com/zacharyLYH/point-n-tell-ui)

**Stack:** TypeScript, React, Playwright/CDP, Tailwind, Docker

## Why I built it
Telling a coding agent "the UI looks broken" wastes tokens and still misses the context it needs. I wanted a way to point at the thing instead of describing it badly.

## What it is
A CLI that opens a live page in a CDP-controlled Chromium with a persistent profile. You screenshot, annotate, record, and comment on the UI; the CLI prints image paths plus console, network, storage, and accessibility context.

## How it's going
It's a token-efficient handoff loop for UI bugs. The overlay is a React + Tailwind shadow-DOM UI, captures run through Playwright/CDP, and recordings are cut with FFmpeg.
