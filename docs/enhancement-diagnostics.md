# Enhancement phase 1 · Algebra feedback

The exact checker decides the verdict first. The lesson layer examines the first unequal pair in a rewrite chain, the two expressions in Exact proof, or a graded practice answer. The investigation starts at the checker's independently verified counterexample. Moving the slider changes the sample only. A new problem uses the existing grader without modifying the original attempt.

| Possible pattern | Evidence used | Example |
| --- | --- | --- |
| Missing cross terms | Square or product of linear expressions retains the ends with one or both cross products omitted | (2x+3)² → 4x²+6x+9 |
| Incorrect distribution | The gap matches dropping one bracket term or leaving it unmultiplied | 3(x−4) → 3x−4 |
| Sign error | Coefficient magnitudes agree with at least one sign reversed | (x−3)² → x²+6x+9 |
| Exponent rule | A matching power transformation, such as retaining the original coefficient | (2x)³ → 2x³ |
| Difference of squares | Squaring a linear binomial and subtracting the squares are interchanged | x²−25 → (x−5)² |
| Incorrect factorisation | Proposed linear factors multiply to a different quadratic or lower-degree result | x²−25 → (x−2)(x+5) |
| Uncollected like terms | Equivalent expansion with repeated written degrees | (x+2)² → x²+2x+2x+4 |
| Partial expansion | Equivalent answer still fails the written monomial checks | (2x+3)² → 4x(x+3)+9 |

Only an explicit expansion task requires collecting terms. The last two cases give form feedback and label the separate false claim used in the slider. Equivalent steps in the free editor remain valid.

## Limits and checks

Rules cover selected structures in the existing one-variable domain. They can miss nested or combined mistakes. Specific square patterns take priority over general factor and sign suggestions. Unmatched answers retain the original verdict. The system neither grades explanations nor infers intent with certainty. Follow-ups use fixed examples with an alternate if the first target equals the original polynomial. No new storage, external services or adaptive learner profile were added.

The phase 0 written-form limitations still apply. A student study would be needed to evaluate whether these explanations help. See the README walkthrough for a manual check.

The production build and 55 Node tests passed, including witness replay, unclassified answers and 48 signed coefficient combinations. All 52 Playwright cases passed across Chromium and Firefox. An earlier run exposed a shared button class that made the keyboard test ambiguous. Giving the follow-up its own class restored the original test without changing its assertions.
