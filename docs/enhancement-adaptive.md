# Enhancement phase 2 · Adaptive practice

## Two-minute walkthrough

1. Open Practice on a fresh page. Choose Start adaptive practice. For (x+2)² = x²+4, predict a match at zero. Keep zero and one. The gaps are 0 and 4. One mismatch disproves the identity.
2. Investigate the gap. Enter x²+4x+4. Both expressions have constant-first coefficients [4, 4, 1]. The coefficient proof establishes the repair for every real x.
3. Try the transfer problem. Expand (2x−2)(2x−2) without clues. A first answer of 4x²−8x+4 moves to level 2. Taking a clue or correcting an earlier answer schedules another opportunity.
4. Start fresh. Submit 4x²−12x+9 for (2x+3)² in the original Practice lesson. Start adaptive practice again. The sign pattern now directs the first investigation to signed products.

## How decisions work

The [lesson module](../src/lessons/adaptive.ts) generates eight families at three levels. Each guided question presents a false comparison. The prediction asks about one input, where the sides can agree or differ. The learner keeps two distinct slider values including a counterexample. Hints move from a conceptual prompt to a procedure and then a coefficient check. The checker verifies both the false claim and the generated solution before the question appears. The learner can submit any answer accepted by the existing form grader.

The [practice view](../src/ui/Practice.tsx) keeps pattern counts and a queue of topics in page memory. The newest detected pattern takes priority. The original square, signs and factor tasks can feed this queue. The free editor, optional phase 1 mini-experiments and non-algebra labs stay separate. With no pending topics, the next investigation rotates through skills.

A guided repair always leads to the same skill in a changed form. A transfer hides the claim and prior proof. A correct, unassisted first submission on a fresh transfer raises the level by one. A retry or clue lowers it by one and queues the skill again. Levels stay within 1–3. An invalid nonblank submission counts as an attempt. Guided responses alone cannot raise a level.

The current exercise retains the first submitted text while retries change the working draft. Completed history keeps skill, level, review and transfer flags, first outcome, help and attempt counts. Switching views preserves progress. Start fresh or reload clears it. No persistent profile, account, AI service or learning score is involved.

## Limits

The generator searches up to 24 parameter choices per skill, level and mode. Equal coefficient lists count as repeats even if written differently. The session reserves the main guided Practice targets and tracks generated problems. It cannot tell whether a learner has previously encountered a problem elsewhere. Repeats are labeled Review and cannot raise the level. Patterns are hypotheses. Difficulty and hint sequencing are design choices awaiting learner evaluation. The existing written-form limitations in the [baseline](enhancement-baseline.md) still apply.

## Automated evidence

The production build and 66 Node tests passed with npm.cmd test. The generator tests cover 1,152 parameter combinations, including overlaps. They replay both sides through independent tree evaluation on the slider grid. A 220-round simulation checks rotation, level limits and repeat labeling.

All 58 browser cases passed with npm.cmd run test:browser across Chromium and Firefox. New cases exercise a mobile proof and transfer, clue use, retry history, navigation, reset and selection after a sign error. The first run exposed a reused navigation selector and a contrast scan during the entrance fade. The adaptive button now has its own selector and the new scan waits for the animation to finish.
