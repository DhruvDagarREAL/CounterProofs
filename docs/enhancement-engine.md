# Enhancement phase 5 · Mathematical engine

## Two-minute walkthrough

1. In Algebra, enter −x^2 on the left and (−x)² on the right. Focus either field to see −(x²) and (−x)². At zero both values are zero. At −2 the values are −4 and 4. View exact proof to compare the x² coefficients.
2. Enter x2 on the right. The message points to column 2 and asks you to choose multiplication or a power. Try −1·x². The coefficients now agree for every real x.
3. Reload and choose Practice. For (2x+3)² submit 4(−x)²+12x+9, then 4x²+12x+9. The first answer is equivalent and needs further simplification. The second finishes the task.

## Equality and form

The [checker](../src/math/index.ts) compares exact BigInt coefficients first. One unequal trial disproves a claim. Matching trials alone cannot prove one. For a nonzero polynomial of degree d, testing 0 through d guarantees a witness. The engine replays that witness on both original trees. The zero difference polynomial is the universal proof.

Only a verified answer to an explicit form task goes through the [written-form checks](../src/lessons/forms.ts). These address the two defects recorded in the [baseline](enhancement-baseline.md).

| Task | Accepted | Equivalent, still unfinished |
| --- | --- | --- |
| Expand (2x+3)² | 9+12x+4x², x²×4+12x+9 | 4(−x)²+12x+9, 4x²+6x+6x+9 |
| Factor x²−25 | (x+5)(x−5), −(5−x)(x+5) | (x+x²−x²−5)(x+5), (2x−x−5)(x+5) |
| Factor x²+6x+9 | (x+3)², (x+3)(x+3) | (x+1+2)² |

A collected expansion allows one term per power in any order. Simple integer coefficients can appear on either side of a variable power. Parentheses around x are harmless. A sign within a powered base, subtracting a grouped sum, unevaluated products and extra zero terms need another step. Zero itself is valid. The checker accepts explicit unit coefficients and first powers.

A factor must visibly contain one linear term and at most one constant. A squared linear factor is a repeated product. The grader accepts equivalent factor order and overall signs. It asks students to simplify extra factors or cancellations. General identity checks, square repairs and challenge patches allow equivalent forms without these task-specific restrictions.

## Notation and limits

The classroom display makes multiplication explicit and uses superscripts. The structural formatter remains separate for syntax comparisons. Multiplication accepts *, ×, · and ⋅. A period remains a decimal point and is unsupported. The trial controls consistently accept the Unicode minus and signed integers from −20 to 20. Check steps recognizes ordinary line breaks, Unicode line and paragraph separators, and equals signs. Single-expression submissions reject those separators.

The domain remains integer-coefficient polynomials in x. Limits remain 120 characters per expression, five expressions per chain, eight nested parentheses, literals through 999, exponents 1–4, degree four at each operation and 4,096-bit intermediate coefficients. Division, radicals and functions remain outside this checker. The worked examples and automated regressions evaluate software behavior only.

## Browser reliability

Firefox regression runs exposed timing problems while entering answers immediately after opening a new view. The practice, challenge and adaptive headings now receive focus during layout. A regression test selects the answer field as soon as it appears and checks that it retains focus through the next two frames. The editor also keeps its interpreted expression visible after blur so controls below it stay in place while clicking View exact proof.

## Automated evidence

The final npm.cmd test run passed both TypeScript builds, Vite production bundling and 81 Node tests. The final npm.cmd run test:browser run passed all 74 Chromium and Firefox cases with the default worker count. Earlier runs exposed the Firefox input and proof interaction issues described above. Existing tests for exact witnesses, generated tasks, degree limits and the 4,096-bit boundary remain in place.
