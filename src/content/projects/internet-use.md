# internet-use

**Role:** Solo developer · **Year:** Aug 2026 — Present · [Live](https://internetuse.bytesbylyh.dev/)

**Stack:** Python, FastAPI, SearXNG, Chrome, SQLite, Docker

## Why I built it
Agents need clean web access, but every tool has its own SDK, response shape, and scraping quirks. I got tired of wiring the same stuff up differently every time.

## What it is
An OpenAI-compatible search, scrape, and transcription API that returns clean Markdown from a query or URL. It drops into any OpenAI SDK client without code changes. Page fetches run in parallel across 5 workers with per-domain backoff and a request budget.

## How it's going
It cut median response time by **40%** across **1K+ searches**.
