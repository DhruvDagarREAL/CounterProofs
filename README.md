# CounterProof

 [MIT License](LICENSE) . Read our [AI-disclosure](docs/ai-use.md) for more details.

Can a wrong algebra rule pass two tests? At x = 0, both sides of (x + 3)² = x² + 9 give 9. At x = 2, adding 12 fixes the numbers. Try that repair at x = 1 and the right side overshoots by 6.

CounterProof is a browser-based math lab for students. It pairs an editable polynomial checker with a square model, independent practice and four guided experiments in functions, sine, cosine and coordinate geometry.

![The square at x = 1. The proposed repair adds 12 while the two strips total 6.](docs/counterproof.png)

## Run locally

Tested on Windows with Node 26.13.1 and npm 11.20.0. Run these commands from the project root in PowerShell. The install needs registry access or a populated npm cache.

```powershell
npm.cmd ci
npm.cmd run build
npm.cmd exec -- vite preview --outDir dist/site --port 4188 --strictPort
```

Open [the local preview](http://localhost:4188/). Stop the server with Ctrl+C. For development, use `npm.cmd run dev` and open the address Vite prints. The static site lives in `dist/site` and uses relative asset paths.

## Try the experiment in 30 seconds

1. In Algebra, pin x = 0, set x to 2 and pin again. Compare 25 with 13.
2. Choose **Explore the square**. Select both gold strips. Each contributes 6.
3. Enter `12`, choose **Check repair**, then **Test x = 1**. The two values become 16 and 22.
4. Replace the term with `3x+3x`. Check again to verify the identity for every real x. Choose **Try a fresh question** to see how first attempts and hints are recorded.

## How the checker works

```mermaid
flowchart TD
 A[Expression] --> B[Bounded parser]
 B --> C[Syntax tree]
 C --> D[Exact integer coefficients]
 C --> E[Independent substitution]
 D --> F{Left minus right is zero?}
 F -->|Yes| G[Verified identity]
 F -->|No| H[Try integers from 0 through degree]
 H --> I[Check witness against both trees]
 E --> I
 I --> J[Report unequal values]
```

The [math engine](src/math/index.ts) stores the constant first. Squaring [3, 1] gives [9, 6, 1]. The two products contributing to 6 correspond to the two rectangles. Equal coefficients prove equality for all real x. A nonzero polynomial of degree d has at most d distinct roots, so d + 1 distinct integers suffice to find a counterexample. The [practice checker](src/lessons/practice.ts) also inspects syntax when a task specifically requests expansion or factorisation.

- Enter x, integer literals 0–999, unary signs, addition, subtraction, products and literal powers 1–4. Examples include `2x`, `2(x+1)`, `x²`, `3×x` and `3·x`. The editor shows `−x²` as `−(x²)` because powers bind before unary signs.
- In Practice, `4(−x)²+12x+9` has the right value for `(2x+3)²`. Simplify the signed base to finish the expansion. Factor tasks require two simplified linear factors or the square of one. See [written-form rules and edge cases](docs/enhancement-engine.md).
- Each expression allows 120 characters, eight levels of parentheses, degree four at each operation and 4,096-bit intermediate coefficients. Division, functions, decimals, other variables and equation solving fall outside this editor. **Check steps** compares up to five rewrites in order.
- Trial inputs range from −20 to 20. The [area lesson](src/lessons/square.ts) recognizes (ax+b)² against a²x²+b² for a = 1–3 and b = 1–6. Its diagram covers integer x from 0 to 10. It labels resizing beyond 2.
- The [four additional labs](src/lessons/topics.ts) use preset claims, sliders and multiple-choice repairs. Trigonometric angles use degrees. Displayed samples may be rounded. Each claim has a mathematical rule for when a sample matches.

## Investigate a possible mistake

Open **Practice** from the initial Algebra screen. Submit `4x²+9` for `(2x+3)²`. At x = 1, the original gives 25 and the answer gives 13. Open **Test values and try a new problem** and move the slider to zero. Both give 9 there. Try the new expansion in the same panel, then return to the original answer. The follow-up leaves the first attempt and attempt count intact.

Try `4x²+6x+6x+9` next. It is equivalent, so the form check uses a separate false claim to explore collecting terms. Finish with `4x²+12x+9`. For free-form comparisons, try `3(x+2)=3x+2` in **Check steps** or open **View exact proof** after a trial.

The [diagnostic rules](src/lessons/diagnosis.ts) suggest one possible explanation using expression structure and exact coefficients. A mismatch is conclusive. Its cause is uncertain. See the [baseline](docs/enhancement-baseline.md) and [coverage and limitations](docs/enhancement-diagnostics.md).

## Try adaptive practice

Choose **Practice → Start adaptive practice**. In a new session, predict whether the sides match at zero. Keep a trial at zero and another at one. Choose **Investigate the gap**, repair the squared sum, then inspect the coefficient proof. **Try a transfer problem** hides the example and changes the expression.

Mistakes in the Practice lessons can change the next investigation. A fresh transfer solved on the first try without clues raises the level, up to level 3. **Start fresh** clears the practice session. See the [selection rules and walkthrough](docs/enhancement-adaptive.md).

## Break or defend a claim

Open **Practice → Counterexample challenge**. Predict whether the claim holds for every real x. Try a few values, explain your reasoning and verify a repair or defend a true identity. The first claim matches at zero. Can you find two different inputs that break it?

Each set has nine claims across three levels. The final level includes fourth-degree polynomials. Return to Practice to pause and resume. Challenge work stays separate from the learning report. See the [challenge walkthrough](docs/enhancement-challenge.md).

## Read your learning report

Open **Practice → Learning report** at any time. First answers include unfinished problems. The report separates independent attempts from hinted answers, guided activities and reviews. A repaired problem can stay in the practice queue until you try a transfer. Use the recommendation to start the next activity or resume one in progress.

**Export anonymous JSON** downloads aggregate counts, topic codes and the recommended activity. Answers and written explanations stay out of the download. **Start fresh** clears the current practice session. See [how the report counts attempts](docs/enhancement-report.md).

## Verify the build

```powershell
npm.cmd test
npx.cmd playwright install chromium firefox
npm.cmd run test:browser
```

The first command rebuilds and runs Node tests. Playwright uses port 4173 and reuses an existing preview there. Stop any unrelated server on that port first. See [QA evidence](docs/phase-5-qa.md) and the [release review](docs/release.md).

## Privacy and credits

The app keeps attempts in page memory. Reload to clear them. Topic navigation uses a topic name in the URL. The app bundles fonts and code locally and runs without accounts, tracking, a backend or runtime AI. Load the site while connected. Offline reopening is unreliable.

Built with TypeScript, React, Vite, Lucide, DM Sans, Space Grotesk and Kalam. Tests use Node, Playwright and axe. See [license notices](docs/third-party-notices.txt), [research and decisions](phase-0/decision-log.md) and [AI assistance](docs/ai-use.md). Student learning outcomes remain unmeasured.

## Enhancement phase 6 · Visual walkthrough

Choose **Only sometimes**, then **Compare x = 0 and 2**. The guided comparison pins the match and mismatch. It preserves custom pins by hiding the shortcut when they occupy those slots. Open **Explore the square**, select the two strips and try adding 12. Test x = 1. The gold bar shrinks to 6 while the purple bar stays at 12. Replace 12 with 6x to see the coefficient proof.

The preview uses the current square parameters. The bars compare nonnegative repairs through 999 in the diagram range. Exact text feedback remains available outside that display range. Reduced motion disables transitions. Practice formulas use styled variables and spaced operators.

Codex implemented and tested this interface with scripted inputs. The production build, 81 Node tests and Playwright run passed. The opening comparison fit 12 simulated widths from 320 to 1280 pixels. First-time comprehension within 30 seconds remains unmeasured.
