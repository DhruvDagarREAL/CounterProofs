# Enhancement phase 0 · Baseline at a4f4a7b

This audit uses the new enhancement numbering. CounterProof.md and the phase-0 folder describe the original build. The working tree was clean. Existing release media, credits, dependency lock and history stay intact.

## Boundaries to preserve

- The parser keeps signs, grouping and multiplication in a bounded tree. Expansion uses constant-first BigInt coefficients. Only a zero difference proves equality. For a nonzero difference of degree d, the checker searches 0 through d and verifies a witness against both trees. Chains stop at the first problem.
- Algebra keeps predictions and pinned trials separate from proof. The square diagram admits a narrow family of claims. Its repair checks the missing term in isolation, so 3x+3x can be a valid repair even when a collected expansion is requested elsewhere.
- Practice records first attempts in memory. Its expansion and factor tasks check syntax after equality. Signs shares the grader. The other four labs use preset claims, exact match rules on their grids and floating point plots. Keep their feedback separate.
- Preserve the existing React cards, keyboard paths, reduced motion, local assets, relative Vite build and reset behavior. Playwright uses a production preview, Chromium and Firefox. The QA suite includes axe, reflow, paste, privacy and subdirectory checks.

## Gaps reproduced

The expansion grader accepts 4(-x)^2+12x+9 for (2x+3)^2. Factor grading accepts (x+x²-x²-5)(x+5) for x²-25 because each factor simplifies to degree one. Both identities hold. Stricter written-form requirements belong to enhancement phase 5.

Practice currently reports a mismatch or generic form advice. Add optional pattern feedback after comparison, leaving unknown errors unclassified. Equivalent rewrites have no counterexample. Any disproof shown for those must explicitly concern a separate false claim. No learner outcomes have been measured.

## Baseline run

On Windows with Node 26.13.1 and npm 11.20.0, npm.cmd test passed both TypeScript builds, the Vite production build and 35/35 Node tests. npm.cmd run test:browser passed 48/48 cases across both browser projects using installed dependencies.
