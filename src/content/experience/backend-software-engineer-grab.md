# Backend Software Engineer · Grab

**Nov 2024 — Sep 2026** · Kuala Lumpur, MY

I worked on cognition-api and the moderation platform. A lot of it was event-sourced tracing, vector search, cost controls, and the migrations nobody really wants to touch but make the system cheaper to own.

## Highlights
- I led the **cognition-backend** deprecation into cognition-api across **3 infrastructure teams**. We moved **150 QPS**, removed a gRPC hop (p99 down **20ms**), and cut roughly **2 eng-weeks/quarter** of maintenance plus about **$1K/year**.
- I built manual-moderation autocomplete + cache. Autocomplete automatically handled **700K of 2M items** (around **35% of moderator effort**), and the cache kept **33% of items** from ever reaching manual moderation.
- I designed the **conmodeventstream SDK** for event-sourced tracing. It's collected **11B data points** so far, and we were planning to use it to retire content moderation's Archivist usage.
- I moved denylist vectors from Milvus to **PGVector**, which cut FindVector latency from **400ms to 20ms** (**95% faster**) and brought vector search back onto Postgres.
- I cut cognition-api Datadog spend **66%** (**$15 → $5/day**) by tightening tags, building new dashboards, and adding runbooks to alerts.

## More of what I shipped
- **Uber integration:** I built the trip notification pipeline as a full-stack engineer across Book, Zephyr, GrabSafety, and PGW. I had almost no familiarity with those systems, so I learned quickly with AI, worked cross-functionally, and we hit feature parity by the sign-off deadline.
- **Prescription drugs:** I onboarded prescription drugs as a new moderation check, scoped the product and engineering changes, implemented the flow, and worked with Risk to fix issues in the prescription keyword lists.
- **Critical dormant bugs:** I fixed a few tricky ones that were core to content moderation BAU: image resizing edge cases, Drishti callback handling for `IMAGE_TYPE_URL`, inactive tier-2 LLM escalation, an uninitialized MM Archivist, and some task table status/decision field types.
- **Cognition-backend migration:** I was the main point of contact across Terraform, Swat, and Meks, and helped make the move from cognition-backend to cognition-api with minimal disruption.
- **Firefly Redis migration:** I moved us from the legacy Redis setup to firefly-redis and refactored the code across cognition-api and cognition-backend, working with the firefly-migration and safety teams.
- **CPU optimization:** I worked on a few CPU reductions for cognition-api: a local cache for resized images, a better large-b64 marshalling library, and cleaner QR checking logic. That gave us about **15% faster QR verification** and **50% lower b64 marshalling latency**.
- **Cross-pod Redis caching:** I designed and implemented a Redis-backed cross-pod cache for conmod decisions, which cut cognition-api calls by about **20%**.
- **Mex-profile:** I led the onboarding of mex-profile into content moderation and set up the whitelisting, list management, appeals, and manual moderation flows.
- **Profanity Tier 3:** I implemented tier-3 profanity detection and worked with country teams to keep the keyword lists culturally appropriate.
- **Allowlist DB migration:** I moved the allowlist from Redis to MySQL while keeping performance, and coordinated the cleanup of legacy Redis records to save cost.
- **Datadog alerting:** I added runbooks to existing cognition-api alerts, created new ones, and updated old alerts to the current standards.
