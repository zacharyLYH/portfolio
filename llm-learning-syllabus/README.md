# A boring story about how an LLM answers

## Handoff purpose

This folder is the source of truth for a set of six independent, interactive learning labs. A future LLM should build only the lab the learner names, using that lab's spec and this overview. Each lab is a self-contained HTML/CSS/JS page with no external CDN. The learner will use the page and an LLM conversation together: the page makes ideas visible; the LLM helps refine the learner's explanation and keeps a durable personal mental-model note.

## Audience and teaching contract

Assume a smart, curious novice. Do not assume they know which questions to ask. Be direct, calm, and concrete. Optimize for a boring story: familiar objects, small changes, predictable cause and effect, no surprise prerequisites. Define a technical term the first time it matters, then use the same name consistently. The learner can ask for depth, so keep the required path light and put deeper topics behind Branch-Out Notes.

Every lab must:

- Begin with a short everyday analogy, then state what the visual model represents and what it leaves out.
- Have a visible place in the shared story: a prompt arrives, becomes a stream of token states, is updated repeatedly, then produces one more token; training explains how the learned patterns were obtained.
- Use multiple coordinated visuals where they improve the mental model. Label direction, units, selected item, and before/after state. Use color redundantly with labels/shapes so color is not the only signal.
- Include frequent applied checkpoints. A checkpoint is a small novel scenario, not a definition quiz. It must be solvable using only this lab and earlier labs, with all scenario facts visible on the page. Do not require outside facts or later concepts. Ask the learner to predict, act, or diagnose before revealing a concise explanation.
- Never make a checkpoint answer easy to copy from nearby prose. Paraphrase the setup and vary the surface details while preserving the concept pattern. Avoid trick questions: one intended inference, sufficient information, clear scope.
- Track completion locally in the page where feasible, but do not score intelligence. Allow retry and show reasoning after an attempt. A checkpoint can be prediction + interaction + explanation; it need not be multiple choice.
- End with a compact “My explanation” notepad prompt: invite the learner to write their own version, a useful analogy, and an open question. Make copy/export easy (plain text download or copy button); do not claim persistence unless actually implemented.
- Include a collapsed Branch-Out Notes drawer at the bottom. Topics there are explicitly optional and not prerequisites.
- Be keyboard usable, responsive, dark mode, readable, and self-contained. No external dependencies or network calls. Keep animation controllable and respect reduced-motion preferences.

## Prose and jargon

Write like a clear human explaining a thing to a capable novice. Keep prose high-level and short where possible, but vary sentence length naturally. Prefer actor-first sentences: name the thing, then say what it does or what happens to it (for example, “The cache keeps earlier key/value results so decoding can reuse them”). Avoid generic praise, filler, canned transitions, and repetitive LLM-sounding summaries. Do not confuse plain language with removing useful technical vocabulary.

Use the real jargon when it gives the learner a compact, reusable handle. Define a term at its first meaningful appearance, right where the learner needs it. Give a short intuitive definition first, then show it in the visual. The definition may use only familiar words or terms already defined. If a term opens a large topic or is essential enough to deserve a full mental model, give it a focused section or a dedicated lab; do not hide the complexity in a parenthetical. If it is only needed in passing, define it in one clean sentence and keep moving. Progressively disclose detail: core meaning first, optional depth later. Tooltips can remind, but must not be the only place a new core term is defined.

## Interaction design hierarchy

Use two interaction types, with the second as the default and gold standard:

1. **Tiny concept animation.** A brief, labeled animation isolates one small idea. Name the objects and direction of change; include play/pause or replay. Use it to orient the learner or explain a transition that is hard to enter directly.
2. **Input-through-process interaction.** The learner supplies values with mouse or keyboard, sees those values move through the model or toy process, and sees the resulting output. This should carry the main learning work. Show the input, intermediate stages, and output together or make the path easy to step through. Let the learner change one thing at a time, compare before/after, and reset. Avoid a control that changes a plot without showing what process it changed.

For each major interaction, identify: (a) what the learner can input, (b) where that input appears, (c) each important intermediate transformation, (d) the output, and (e) what comparison makes the causal effect legible. Use mouse dragging where spatial change is the concept; use keyboard-editable numeric inputs/sliders where values are the concept. Provide both when reasonable. Do not animate every number at once: allow stepping or highlighting the current stage so the learner can follow the computation.

The page should progressively disclose controls and detail. Start with a useful default run and a small number of controls. Reveal a more detailed trace or advanced control when the learner asks for it or reaches the relevant section. Keep the process itself available; do not make the learner infer hidden steps from a changed output alone.

## Story map and dependency order

| Order | Lab | Story beat | Depends on |
|---|---|---|---|
| 1 | [Text becomes a stream](01-text-to-stream.md) | Words become starting token states | Everyday idea of words and similarity |
| 2 | [Tokens share information](02-attention.md) | A position gathers selected earlier information | Lab 1 token row and vector-as-state idea |
| 3 | [A token reshapes its state](03-ffn.md) | Each position transforms its gathered state | Lab 2 distinction: mix across positions vs transform one position |
| 4 | [Keep the stream usable](04-residuals.md) | Repeated updates retain a stable signal | Labs 2–3 as generic layer updates |
| 5 | [Produce the next token](05-generation.md) | Scores become a sampled token; generation repeats | Labs 1–4 as model producing a final state |
| 6 | [How patterns are learned](06-training.md) | Repeated prediction errors nudge a tiny model | General prediction and parameter ideas; no calculus prerequisite |

Training is last because the learner first sees what the system does. It then explains where behavior comes from without interrupting the answer-generation story. The six pages remain independently buildable; each spec includes a tiny recap of prerequisites.

## Shared interaction language

- **Prompt strip:** tokens laid left-to-right; selected token is outlined and named.
- **State:** a simplified vector/state display, never imply a 2D drawing is the real model representation.
- **Update:** distinguish information gathered from the transform applied.
- **Predict → try → explain:** checkpoint rhythm. Keep explanation hidden until a prediction/attempt, but provide a skip/reveal option.
- **Break it:** use safe sliders/toggles to make a model's limitation visible; always provide reset.
- **Branch-Out Notes:** optional drawer with a sentence on why each topic comes later.
- **My explanation:** durable learner-authored artifact, distinct from system explanation.

## Checkpoint authoring and quality bar

Put 3–5 checkpoints per lab: one after the first core picture, one after the main interaction, one transfer/diagnosis case, and optionally one synthesis checkpoint. Use varied formats (predict a heatmap cell, drag to satisfy a condition, choose which trace is plausible, explain a changed outcome). Give a hint that points to a relevant visual, not the answer. On reveal, explain the causal link in 1–3 sentences. Provide an “I’m unsure” route that explains the needed idea without penalty.

Before shipping any question, verify: (1) every needed fact is in the current/earlier lab; (2) scenario is self-contained; (3) it tests application, not recall; (4) wording does not echo the answer text; (5) there is one defensible target outcome; (6) it teaches a reusable pattern. Do not use opaque grading. For free text, give a model of good reasoning and let learner self-compare rather than pretend an unreliable evaluator is authoritative.

## Scope guardrails

The labs are conceptual visualizers, not faithful implementations or claims that a small toy is a production LLM. Keep each lab's exclusions in its spec. In particular, do not let optional notes leak into the core explanation. No tokenization algorithm lesson, positional encoding lesson, multi-head attention, training calculus, loss curves in the FFN lab, or hardware/quantization details in inference.

## Build handoff

For the requested lab, read this file and its numbered spec. Build one standalone HTML file unless the learner asks for another packaging. Include semantic controls, labels, reset, and a clear state summary. Keep the central concept visible at all times; supporting plots should reinforce it, not compete. The page should work by opening the file directly. Test only when the learner asks to verify; visual behavior should still be reasoned through carefully during implementation.
