# Lab 6 — How patterns are learned

## Learner-facing promise
See a tiny model’s predictions move toward example data through repeated nudges, and explore how step size and momentum change that path.

## Outcomes
Explain training as adjusting model settings to reduce prediction mismatch over examples; read a loss-valley contour as “lower is better” terrain; distinguish a small steady step from overshooting; describe momentum as carrying some direction from recent steps. No calculus vocabulary required.

## Recap and scope
Generation labs showed a model producing a next token from learned settings. This toy curve fitter explains the broad learning loop, not language-model scale or a literal Transformer training run. UI must contain zero calculus formulas. Arrows show slope direction and step size only.

## Visuals and interactions
1. Target 1D curve and current tiny-model curve, with a few sample points and a clear mismatch visualization.
2. 2D loss-valley contour map with draggable starting dot. Label axes as two toy model settings, not real named parameters. Show downhill direction and each step arrow.
3. Step and Auto-run buttons, pause/reset; Learning Rate slider can yield slow progress, useful movement, overshoot, or divergence; Momentum slider shows directional carry. Display current step and plain-language status.
4. Live loss-vs-step sparkline, marked as a mismatch score (lower is better), not a formula. Keep numerical range and divergence display readable.

## Checkpoints
1. **Starting point:** Two dots are shown, one on a higher contour than another. Ask which starts with larger mismatch and why. Learner selects; reveal contour labels.
2. **Learning rate:** Show a path that jumps across the valley repeatedly. Ask which control is the likely first adjustment and predict the path effect. Reveal reducing step size should shorten jumps in this toy.
3. **Momentum:** A path crosses a flat-looking patch while retaining direction. Ask why it may keep moving. Reveal it carries some recent direction; it can help across slow patches and can also overshoot.
4. **Divergence diagnosis:** Loss values rise for several steps. Ask whether to celebrate progress or inspect settings. Reveal rising mismatch indicates this run is moving away from a better fit; lower rate/reset and compare.
5. **Transfer:** Current curve fits visible points but misses between them. Ask what is known from this view and what remains unknown. Reveal displayed examples are fit better/worse, but this toy alone does not establish broad language ability.

## Controls and “Break it” prompts
Learning Rate: “What does the path do when every nudge is too large?” Momentum: “When can carried direction help, and when can it carry the model past the low area?” Auto-run: “Does a falling trace mean every individual step fell?”

## Optional Branch-Out Notes
AdamW/optimizer states; warmup and schedules; SFT/LoRA/RL; multi-token prediction. One sentence each; no equations.

## Completion and notepad
Learner writes a short story of one training step, records an observed failure mode and a correction, and identifies one claim this toy cannot support.
