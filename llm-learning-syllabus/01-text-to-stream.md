# Lab 1 — Text becomes a stream

## Learner-facing promise
See how a prompt can be represented as a row of token states, and how a simple similarity view can help inspect those states.

## Outcomes
By the end, learner can explain that a token is assigned a numeric representation; compare directions using cosine similarity as a toy geometric measure; describe why a 2D map is only a teaching sketch; and trace prompt text → token cards → starting state stream.

## Story and scope
Hub beat: “The cat sat on” arrives and becomes a starting stream. Introduce token cards as model input units, without teaching how tokenization algorithms split text. The embedding map has about 12 named points (king, queen, man, woman, cat, dog, car, truck, happy, sad, paris, france). Explain that actual representations have many dimensions and similarity is not meaning itself. Strictly omit BPE, positional encodings, and training math.

## Visuals and interactions
1. Prompt strip that can select a token, with a gentle transition to a row of vector cards.
2. Draggable 2D scatter with preset points; cosine similarity list/matrix updates when a point moves. Show nearest neighbors and numeric similarity, reset layout, and explain that changing a point changes the toy map only.
3. Vector arithmetic toggle “king − man + woman”; animate the constructed arrow, label the nearest point (queen in the initial illustrative setup), and allow drag edits to show the relation can break.
4. Small overview: actual token state is a vector; the 2D canvas is a projection/analogy, not the real dimensionality.

## Checkpoints
1. **Predict:** Two tokens are close on the map, then learner drags one far away. Ask what should change in the neighbor list and which thing does not change (the text spelling). Reveal that the list follows toy-vector distances, not spellings.
2. **Diagnose:** Place “happy” and “sad” at right angles. Ask whether they are maximally opposite in this toy geometry. Learner uses the angle cue; reveal that 90° means neither aligned nor directly opposite, while 180° is the opposite direction in this simplified picture.
3. **Transfer:** A learner moves “truck” near “car” and asks if the model now knows every fact about trucks. Ask what the picture supports. Reveal that it supports a similarity pattern in this toy map, not a complete fact store.
4. **Synthesis:** Given a new three-token prompt built from the cards, ask learner to order the stages from text to starting states. Drag/reorder, then reveal the path.

## Controls and “Question to ask” prompts
Map drag: “If I move one point, which neighbors should change?” Arithmetic: “Which small edit would make this relation stop pointing near the expected word?” Prompt strip: “What information is present before any token has looked at another?”

## Optional Branch-Out Notes
Contextual embeddings (why a token state later changes with context); BPE/subwords (how input units may be pieces); anisotropy (why real vector spaces do not behave like evenly spread toy maps).

## Completion and notepad
End by asking learner to describe “token representation” in their own analogy, note what the 2D map cannot claim, and save one question for Lab 2.
