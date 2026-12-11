# Blurt

**Role:** Solo developer · **Year:** Oct 2026 — Nov 2026 · [Live](https://blurt.bytesbylyh.dev/)

**Stack:** Go, React, Redis Streams, SQLite, Docker

## Why I built it
I kept wanting to capture a thought without opening a notes app, especially when I'm walking or driving. The friction was the whole problem.

## What it is
A self-hosted, voice-first reminder system. One recording becomes a reminder, a memory, or both. Redis Streams handles the jobs, SQLite keeps things durable, and there's crash recovery so a capture doesn't disappear if something restarts.

## How it's going
It's used by **20+ people**. p95 end-to-end latency is under **2s**. I also built a three-layer eval harness (L1–L3) that scores prompts against real models; it lifted planner pass rate from **61% to 94%** and cut prompt regressions by **80%**.
