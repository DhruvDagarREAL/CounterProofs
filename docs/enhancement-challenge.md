# Enhancement phase 4 · Counterexample challenge

## Two-minute walkthrough

1. Open Practice and choose Counterexample challenge. Predict whether (x+2)² = x²+4 holds for every real x.
2. Pick 0, then 1. Both sides give 4 at zero. At one the values are 9 and 5. Choose Use counterexample and explain why the two products 2x and 2x matter.
3. Choose Add a term and try 4. It fixes the trial at one. At zero the repair gives 8 instead of 4. Try 2x+2x instead. Compare the coefficients 4, 4 and 1.
4. Advance to 3(x−2) = 3x−6. Test a value, choose Defend as an identity and explain how distribution works. Verify the identity to see why the coefficients agree.

## Correctness and progression

The [generator](../src/lessons/challenge.ts) varies nine templates across six repeating sets. Three levels cover basic identities, signed products and higher powers. Each level mixes one identity with two false claims. Before presenting a claim the checker verifies a correct rewrite and disproves a distractor using exact polynomial arithmetic.

The final claim in the first set compares x⁴ with 6x³−11x²+6x. Their difference is x(x−1)(x−2)(x−3). Four matches at 0 through 3 leave the claim undecided by those trials alone. At 4, the values are 256 and 232.

The [challenge screen](../src/ui/Challenge.tsx) requires a prediction and at least one submitted trial. Integer inputs range from −20 through 20. Each trial is replayed against the original expression trees. A false claim requires an unequal trial. Any such input works. Every false claim has a witness between 0 and 4 because the difference is nonzero with degree at most four. A true claim proceeds to a written defense and exact proof.

After disproof the learner can replace the right side with an equivalent rewrite of the left or add an expression equal to the gap. For a patch P, checking P = L − R is equivalent to checking L = R + P. Checking the draft separately keeps parser limits intact. The checker accepts rearranged terms and equivalent products. A direct copy of the left expression prompts a different rewrite. This check cannot assess how much reasoning went into a solution.

The explanation must contain nonblank text. Learners compare their own reasoning with a worked explanation after verification. The app does not grade prose or infer comprehension. Current challenge work stays in page memory while switching views. Next claim discards the prior round. Start fresh or reload clears the set. The challenge is separate from adaptive selection, report metrics and exports.

## Automated evidence

The production build and all 73 Node tests passed with npm.cmd test. New tests cover all 54 generated positions, exact witnesses, multiple repair forms, invalid input and the four-match example. The full Playwright run passed 66 cases. After tightening the input layout and adding a complete set walkthrough, the challenge suite passed all six cases across Chromium and Firefox. Four cases overlap the full run, for 68 distinct browser cases across runs. These are scripted checks, not student outcomes.
