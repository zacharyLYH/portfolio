# Senior Software Engineer · Grab

**Oct 2026 — Present** · Kuala Lumpur, MY

I work on content moderation systems and internal tooling at Grab. Lately that's been AV moderation and the merchant-facing stuff around it.

## What I've been doing
- I designed and shipped **ScatterGather Engine**, a distributed map/reduce thing that powers AV moderation at around **500 jobs/day** across video and PDF. I built it from scratch and tried to make the observability good enough that we can actually tell what happened.
- I reworked the video moderation pipeline and added audio moderation. The old one worked until it didn't, so I went back to first principles, used AI to explore the system properly, and tried three designs before landing on something we could live with long term.
- I shipped self-serve merchant moderation and a Slack-native **ConMod AI agent** that handles **600+ merchant moderation change requests**. It cut ops turnaround from **1 day to under 5 min**, saved roughly **30 eng-hours/month**, and does authN/authZ through token exchange on our internal OIDC/IAM.
- I also did a self-initiated Drishti portal revamp and the e-commerce bulk appeal work. That unblocked the e-commerce team, cut appeal turnaround from **2 days to under 5 min**, and removed around **1K manual work items**.
