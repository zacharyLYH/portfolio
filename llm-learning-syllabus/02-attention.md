# Lab 2 — Tokens share information

## Learner-facing promise
Watch one token position gather information from earlier positions, and see how a causal rule changes what it can use.

## Outcomes
Explain attention as a weighted gather from token states; read a row of attention weights; predict how a causal mask blocks later positions; distinguish information routing from the later per-token transform (previewed here, explained in Lab 3).

## Recap and scope
Lab 1 showed a prompt becoming a row of token states. Use “The cat sat on it.” No need to infer what “it” refers to; this lab shows routing choices, not language understanding. Single-head causal attention only. Strictly omit multi-head attention, RoPE, and FlashAttention.

## Visuals and interactions
1. Five-token row with a selectable query position and curved, weighted routing lines from eligible source positions.
2. Live 5×5 heatmap: rows are the receiving/query position; columns are source positions. Empty/hatched cells are blocked. Add row total and percent labels.
3. Q/K similarity controls: clickable token pairs or a small set of sliders adjust routing preference; V controls change the content carried along a route. Keep the toy mapping explicit and do not imply these are literal production parameters.
4. Causal Mask ON/OFF; on means later columns are blocked, labeled “−∞ before softmax → 0%.” Off reveals future routes.
5. Temperature / scale slider changes concentration of each row’s weights; animate lines and heatmap together. Reset restores a clear baseline.

## Checkpoints
1. **Read a row:** For query “on,” three earlier tokens receive 10%, 30%, 60%. Ask which source contributes the largest share. Learner clicks a line; reveal the 60% source and explain weighted gathering.
2. **Causal diagnosis:** Select “sat” with mask on; ask whether “on” can affect its current output. Learner inspects blocked cells; reveal no, because it is a future position.
3. **Counterfactual:** Turn mask off and raise one future token’s similarity. Ask what visible evidence should change first. Reveal the heatmap/routing weights for the selected row; no need to claim the model’s final answer changes in a particular semantic way.
4. **Content vs route:** Hold weights fixed, change a source token’s V content. Ask whether line thickness or carried contribution should change. Reveal that the route weights stay fixed while the gathered content changes.

## Controls and “Break it” prompts
Similarity: “If this source becomes a better match, which row should react?” Values: “What if the strongest route carries unhelpful content?” Mask: “Which future source becomes available if the rule is off?” Scale: “When weights flatten, does the query rely on one source or several?”

## Optional Branch-Out Notes
GQA (sharing key/value groups); MLA (compressed attention state); RoPE (position-related rotation); FlashAttention (more efficient attention computation); hybrid linear attention. One plain sentence each; no prerequisite explanation.

## Completion and notepad
Prompt learner to explain routing with a non-language analogy and record one case where a visible route is not proof of semantic understanding.
