# localhost-ai

**Role:** Solo developer · **Year:** 2026 — Present

**Stack:** OpenAI-compatible API, local models, Docker

## Why I built it
Local models are private and cheap, but every tool speaks a slightly different API. I wanted one local endpoint that just works with the tools I already use.

## What it is
A local-first, OpenAI-compatible server for running models and services on your own machine. BurrowAI uses it for speech synthesis through `/v1/audio/speech`, so private data and model calls stay on the host.

## How it's going
It's a drop-in endpoint for local AI workflows. It works with any OpenAI SDK client, with no cloud dependency.
