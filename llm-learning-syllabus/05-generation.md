# Lab 5 — Produce the next token

## Learner-facing promise
Follow a model from candidate scores to one sampled token, then watch the prompt grow one token at a time with or without cached prior work.

## Outcomes
Distinguish raw scores from probabilities; predict how temperature/top-k/top-p change the candidate distribution; describe sampling as selecting one token; contrast prompt prefill with incremental decode; explain what KV cache reuses in this toy counter.

## Recap and scope
Labs 1–4 described how a prompt becomes and updates a stream. This lab starts at candidate next-token scores. Do not claim sampling guarantees a coherent answer. Strictly omit GPU hardware specs and quantization details.

## Visuals and interactions
Two side-by-side panels. **A — Sampling:** eight candidate tokens with raw logit bars; live temperature, top-k, top-p controls; probability bars and exact displayed percentages; one-token sample button with seedable/repeatable mode or clearly labeled random mode. Show candidate removal/renormalization when filtering applies. **B — Prefill vs Decode & KV Cache:** Prompt Length and Tokens to Generate sliders; timeline of initial prompt processing and generated steps; KV Cache ON/OFF; orange marks repeated work, green marks reused entries; simple memory and compute counters with units defined in toy token-position operations. Step button and auto-run/reset.

## Checkpoints
1. **Temperature:** Given two candidates with unequal scores, ask which setting should make their displayed probabilities more alike. Learner adjusts slider; reveal lower temperature sharpens and higher temperature flattens in this UI’s stated convention.
2. **Top-k/top-p:** A candidate is low-ranked and outside the retained set. Ask whether it can be sampled after filtering. Reveal removed candidates have zero probability and surviving probabilities renormalize.
3. **Sampling:** A token has the highest probability but not 100%. Ask whether one click must select it. Reveal it is more likely, not guaranteed, unless distribution is effectively one-hot.
4. **Cache comparison:** Hold prompt and generation lengths fixed; compare cache on/off. Ask which counter should grow with repeated prefix work. Reveal orange redundant compute rises without cache; green reuse/memory appears with cache. Define the toy accounting, avoid hardware claims.
5. **Loop synthesis:** Sample a token and append it. Ask what becomes the next decode step’s new input. Reveal the new token is appended while prior context remains available (cached when on).

## Controls and “Break it” prompts
Temperature: “When do several candidates become plausible?” Top-k/top-p: “Which option did filtering remove?” Sample: “What does one draw tell us about the next draw?” Cache: “Which work repeats when the prefix is recomputed?”

## Optional Branch-Out Notes
Prefix caching; speculative decoding; continuous batching; quantization. Keep hardware/quantization detail out of core.

## Completion and notepad
Ask learner to narrate score → probability → sample → append, then explain what cache saves in their own words.
