# BurrowAI

**Role:** Solo developer · **Year:** 2026 — Present · [Live](https://burrowai.bytesbylyh.dev/) · [GitHub](https://github.com/zacharyLYH)

**Stack:** TypeScript, React, Hono, LangGraph, SQLite, Docker

## Why I built it
I kept running into the same problem with research chat: I'd ask something, get a useful answer, then lose the good branch in a wall of scrollback. I wanted something closer to how I actually think, where an answer can split off and keep going.

## What it is
A cloud-synced, BYOK research workspace where every answer can branch into an infinite canvas. The agent loop generates, searches, validates, repairs, and streams Markdown with citations and follow-ups. State lives on the server, so the canvas survives refreshes and switching devices.

## How it's going
It's used by **50+ people**. I shipped branching from any answer or text selection, server-persisted canvas state, standalone HTML export, and PWA push notifications. It runs behind Cloudflare Tunnels on a self-hosted Mac mini.
