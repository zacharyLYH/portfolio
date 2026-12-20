# Senior Software Engineer · Grab

**Oct 2026 — Present** · Kuala Lumpur, MY

I work on content moderation and safety systems, along with internal tooling at Grab. Lately, I've focused on audio-visual (AV) moderation and the merchant-facing tools around it.

## What I've been doing
- I designed and shipped **ScatterGather Engine**, a distributed map/reduce system that powers AV moderation for around **500 jobs/day** across video and PDF. I built it from scratch, with observability that helps us understand what happened when a job runs.
- I reworked the video moderation pipeline and added audio moderation. The old pipeline had reached its limits, so I revisited the design from first principles, used AI to explore the system, and evaluated three approaches before choosing one we could maintain long term.
- I shipped self-serve merchant moderation and a Slack-native **ConMod AI agent** that handles **600+ merchant moderation change requests**. It cut ops turnaround from **1 day to under 5 min**, saved roughly **30 eng-hours/month**, and does authN/authZ through token exchange on our internal OIDC/IAM.
- I also initiated a Drishti portal revamp and worked on bulk appeals for e-commerce. This unblocked the e-commerce team, cut appeal turnaround from **2 days to under 5 min**, and removed around **1K manual work items**.
