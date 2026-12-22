# Lab 3 — A token reshapes its state

## Learner-facing promise
See how a small per-token network can reshape a gathered state, and contrast that job with attention’s mixing across positions.

## Outcomes
Explain the expand → activate → shrink sequence; distinguish a linear transform from a nonlinear one; connect hidden width to the number of patterns the toy can represent, without treating width as a guarantee of quality.

## Recap and scope
Lab 2 gathered information into a token state. This lab transforms one selected state at a time; it does not route between tokens. Toy 2D plane is illustrative. Strictly omit backpropagation and loss curves.

## Visuals and interactions
1. Input plane with draggable (x1,x2) dot and a live output/decision-region heatmap. Include axes and a “toy example” label.
2. Two-layer block diagram: input → hidden neuron bars → activation → output. Selecting a hidden neuron highlights its contribution.
3. Activation choices: No Activation (Linear), ReLU, GELU / SwiGLU. For the last option, make clear it is a simplified family view; do not pretend GELU and SwiGLU are identical. A sub-toggle may compare smooth GELU with a simple gated SwiGLU cartoon.
4. Hidden Width 2, 4, 8, 16. Update the boundary visibly and keep a stable color scale.

## Checkpoints
1. **Predict:** With activation set to linear, learner adds hidden width. Ask whether stacking more linear pieces alone guarantees a folded boundary. Reveal it remains a linear overall mapping in this toy setup.
2. **Read a fold:** Turn on ReLU and move the input across a visible boundary. Ask what feature changes at the boundary. Reveal which hidden response switches from inactive to active.
3. **Transfer:** Two inputs land in different colored regions. Ask what the picture establishes (different toy outputs/regions) and what it cannot establish (which real-world class is correct). Reveal that boundary is defined by this toy model.
4. **Compare roles:** Show a state after attention and before FFN. Ask whether the next operation should pull from another token or transform this token. Reveal the lab’s per-token transform role.

## Controls and “Notice what happens” prompts
Activation: “What behavior disappears when the bend is removed?” Width: “Where did a new bend appear, and did every region improve?” Input drag: “Can a tiny move across this line switch the active pattern?”

## Optional Branch-Out Notes
SwiGLU gating; fine-grained MoE routing; short convolutions. Mention these as ways to change/route transformations, not material required to understand the base block.

## Completion and notepad
Ask learner to explain the difference between gathering information and reshaping it, and capture one observed boundary behavior.
