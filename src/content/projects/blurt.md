# Blurt

**Role:** Solo developer · **Year:** Oct 2026 — Nov 2026 · [Live](https://blurt.bytesbylyh.dev/)

**Stack:** Go, React, Redis Streams, SQLite, Docker

## Why I built it
Some things are important enough to remember, but not important enough to open your calendar app and spend 15 seconds writing them down. Maybe you need to take out the trash in the morning or pick up mustard while you're out shopping. The friction is all the taps it takes to set a reminder. Voice felt like the right way to blurt out the clutter in your mind. Apple's Siri wasn't working well for me, so I built my own.

## What it is
A self-hosted, voice-first reminder system. One recording can become a reminder, a memory, or both. Redis Streams handles background jobs, SQLite stores the data durably, and crash recovery keeps a capture from disappearing if a service restarts.

## How it's going
More than **20 people** use it, and p95 end-to-end latency is under **2s**. I also built a three-layer evaluation harness (L1–L3) that scores prompts against real models. It raised the planner pass rate from **61% to 94%** and cut prompt regressions by **80%**.
