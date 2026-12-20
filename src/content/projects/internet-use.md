# internet-use

**Role:** Solo developer · **Year:** Aug 2026 — Present · [Live](https://internetuse.bytesbylyh.dev/)

**Stack:** Python, FastAPI, SearXNG, Chrome, SQLite, Docker

## Why I built it
Agents need clean web access, but every tool has its own SDK, response shape, and scraping quirks. I got tired of wiring the same stuff up differently every time.

## What it is
An OpenAI-compatible search, scraping, and transcription API that returns clean Markdown from a query or URL. It works with any OpenAI SDK client without code changes. Page fetches run in parallel across five workers, with per-domain backoff and a request budget. I host internet-use on my Mac mini to avoid data-center IP blocks. For pages that stop automated requests, it can launch a Chrome browser through Playwright.

## How it's going
Handled more than **1,000 searches**.
