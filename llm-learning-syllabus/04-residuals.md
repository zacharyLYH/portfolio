# Lab 4 — Keep the stream usable

## Learner-facing promise
Watch a signal pass through twelve update layers and see why skip paths and normalization can help keep its scale manageable.

## Outcomes
Read a per-layer magnitude trace; describe a residual skip as carrying the incoming signal alongside an update; explain normalization as rescaling a state to a controlled range; identify runaway growth or shrinkage in the toy.

## Recap and scope
Labs 2–3 showed two kinds of layer update. Here they are abstracted as a small update added to or substituted for the running stream. Conceptual forward numbers only; no calculus.

## Visuals and interactions
1. Twelve-layer vertical stack with current layer highlighted, displaying incoming magnitude, update magnitude, outgoing magnitude.
2. Bar/sparkline plots for mean and variance across layers 1–12. Explain these are toy summary statistics, not an actual model report.
3. Residual Skip Connections ON/OFF; RMSNorm / LayerNorm ON/OFF (label both as scale-control examples, avoid conflating their exact definitions).
4. Weight Scale 0.5×–1.5×. Animate forward pass; show finite numeric values and a clear “growing quickly” / “shrinking” state rather than literal Infinity if rendering becomes unusable. Reset.

## Checkpoints
1. **Trace prediction:** With skips and norm off, choose a scale above 1. Ask whether repeated updates trend upward or downward in the supplied toy rule. Reveal trend from the plotted values, not a general theorem.
2. **Compare paths:** Hold scale fixed; toggle skip. Ask which trace preserves more of the input signal in this toy. Reveal side-by-side values.
3. **Diagnose:** A trace grows across layers, then normalization is enabled. Ask what should become more controlled and what is not thereby guaranteed (semantic correctness). Reveal magnitude/variance behavior and limit.
4. **Transfer:** Set scale below 1 and disable stabilizers. Ask what pattern signals vanishing. Reveal the decreasing bars and relate it to a weak signal reaching later layers.

## Controls and “Try breaking it” prompts
Skip: “What happens to the incoming signal when each layer only replaces it with an update?” Norm: “Which part of the trace is brought back into a manageable range?” Weight scale: “At what setting does the stack start growing or fading?”

## Optional Branch-Out Notes
Pre-norm vs post-norm; QK-Norm; multi-stream residual buses.

## Completion and notepad
Ask learner to tell the twelve-layer story using “incoming signal,” “update,” and “scale,” and note which toggle helped in the toy and why.
