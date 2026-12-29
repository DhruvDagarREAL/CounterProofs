# CounterProof
## Can you break your own algebra rule?

**Cosmo Hacks 2026 · Middle/High School · Solo project plan · 28 December 2026**

> A student checks a wrong formula, gets the right number, and walks into an exam believing it works. CounterProof lets them catch the coincidence, see the missing mathematics and repair the rule themselves.

**First action today** — Spend 20 minutes on the paper exercise in Phase 0. If someone can recite a formula but cannot explain the two missing pieces, you have a concrete reason to build the first experiment.

**Delivery target** — Sunday, 17 January 2027, 7 pm IST. Keep 18 January for fixes and verification. The official cutoff is **Tuesday, 19 January 2027 at 3:30 am IST**. Submit early during waking hours. This is a plan. All benchmarks, student outcomes and product features below remain to be demonstrated.

[The experience](#the-experience) · [Research](#research) · [Build calendar](#build-calendar) · [Phase prompts](#phase-prompts) · [Test bank](#test-bank) · [Student pilot](#student-pilot) · [Demo](#demo) · [Submission](#submission) · [Sources](#sources)

---

## The experience

### The opening experiment

A Class 9 student opens the app. The first screen is already a usable experiment. A sample claim is loaded, with both sides editable.

**“Does this work for every value of x?”**

```text
                     (x + 3)²  =  x² + 9

                x = 0          [ Try another x ]

              Left side            Right side
                  9                     9

           They match here. Does that settle it?
      [ Always true ]   [ Only sometimes ]   [ Unsure ]
```

1. **Predict.** The student predicts whether the rule always holds. This records a prediction for that attempt. It never changes the mathematical verdict.
2. **Try to break it.** Enter a whole number. At 2, the two sides give 25 and 13. Pin the results at 0 and 2 next to each other. The student has disproved an identity with a single example.
3. **Find the missing 12.** A square of side 5 splits into a 2 by 2 square, a 3 by 3 square and two 2 by 3 rectangles. The right side accounts for just the two squares. Selecting either missing rectangle links it to one multiplication in `(x+3)(x+3)`.
4. **Repair.** The student places both rectangles, then writes the missing term. Accept `3x + 3x`, `2(3x)` or `6x`. Let the student try `12` too. It fits the example at 2, so the app tests another value and exposes why a constant repair fails.
5. **Prove.** Reveal the general expansion. Mark the corrected identity verified only after exact polynomial comparison. The student explains why there are two cross terms.
6. **Transfer.** Hide the model and ask for the expansion of `(2x+3)²`. Check the first attempt separately from a hint-assisted solution. The correct expansion is `4x²+12x+9`.

**The memorable moment is the second trap.** A student can patch the number 12 into the expression and still be wrong. At x = 1, the original square gives 16 and the patched expression gives 22. Keep the student's patch visible while the rectangles shrink. Ask “Which part of your repair should change when x changes?” Give them a chance to do it.

### The feature that earns a second look

**Challenge the checker.** Let a student type a false identity that passes two spot checks. An example is `(x+2)² = 2x²+x+6`. Both sides agree at 1 and 2. At 3 they give 25 and 27. The checker can reveal the exact difference `-x²+3x-2` and explain why comparing coefficients settles the question. This is a deliberately constructed puzzle. Label it as such, separate from common student errors.

After the primary lesson is stable, offer a “Make a trap” button. Given a simple polynomial P and two distinct small integers a and b, construct Q = P + (x−a)(x−b). Show P and an expanded Q. Ask the learner to find where they differ. Always verify the generated expressions before displaying them. A quiet challenge for advanced students is to explain why the trick works. This mode is optional.

### What to ship

| Priority | Promise to the student | Evidence that it works |
|---|---|---|
| Essential | Enter two expressions or a short chain of algebra steps | A judge can change the coefficients from the keyboard and rerun it |
| Essential | See a lucky match, a counterexample and an exact verdict | Saved numerical checks agree with hand calculations |
| Essential | See why a squared sum lost area and repair it | The two rectangles and the symbolic gap change together |
| Essential | Try a fresh question without hints | The first attempt and the assisted result stay distinct |
| Strong addition | Explore a second mistake, such as confusing a difference of squares with a squared difference | A different explanation works on a fresh input |
| Only if stable | Create two-match puzzles, replay a repair, or install for offline use | A new feature works from a fresh launch without breaking the main lesson |
| After the event | Handwriting recognition, accounts, multiple variables, general equation solving, multilingual narration, a teacher portal | These would each need further design and validation |

A first release can be useful with one excellent visual family and a general checker for the stated polynomial subset. Never suggest that every accepted expression has a custom animation.

## Research

### Why this direction

| Evidence | What it changes in CounterProof | Boundary |
|---|---|---|
| Mathway documents checking a student's work line by line and flagging the earliest error [5]. GeoGebra describes interactive notation, feedback and hints [6]. FourFerries checks derivations [7]. | Lead the demo with the surprisingly successful substitution and the failed constant repair. Keep line checking as supporting infrastructure. | Product documentation establishes overlap. It cannot prove worldwide novelty or relative quality. |
| Booth and colleagues studied explained examples during guided algebra practice [8]. Their experiments support investigating incorrect examples as a route to conceptual understanding. | Put a plausible error and its repaired form side by side. Ask precisely why the original fails. | The study involved a different lesson and instruction system. It does not validate this prototype. |
| A 2024 research review finds stronger evidence for immediate gains from explanation prompts than for delayed procedural transfer [9]. | Ask one short “why” question. Follow with a new item and, if practical, another one a day or two later. | An immediate correct answer alone tells us little about retention. |
| The US Institute of Education Sciences recommends connecting concrete and abstract representations and combining graphics with verbal explanations [10]. Its algebra guide also discusses analysing solved work [11]. | Selecting a rectangle highlights its multiplication and its term in the expansion. Give an equivalent text description. | Recommendations differ in evidence strength. The algebra guide rates solved-problem analysis as having minimal evidence. Test this design locally. |

**Research question** — After exploring a case where a false identity happens to work, can a learner independently reject a new false identity and explain the missing term?

**What would change the plan?** If learners understand that a counterexample disproves a rule but cannot find the two products, prioritize the rectangle-to-multiplication link. If they can find the rectangles but keep answering with a number, prioritize the failed constant repair. If both are easy, test the coefficient case before adding more topics.

### Why this fits the event

The organizer gives each criterion 20 points. Ties go first to impact and theme fit, then functionality, then technical implementation [1–3]. The following are evidence targets, not score predictions.

| Criterion | What the judge should actually see | What undermines the claim |
|---|---|---|
| Impact and theme fit | One clearly identified student difficulty, a fresh question and honest results or limitations | Generic claims about helping everyone |
| Functionality | A different coefficient, a wrong repair, an equivalent repair, and recovery after a bad input | A fixed animation that only works for the sample |
| Technical implementation | Explain the parser, exact coefficients, generated witness and one test that caught an error | Treating a handful of substitutions as proof |
| Creativity | A lucky match followed by a convincing wrong repair that students can investigate | Claiming that step checking itself is new |
| Presentation | The viewer sees the puzzle immediately, then one complete learning experience | Spending the opening minute on branding or a feature list |

## Build calendar

I assumed a Windows PC, one developer, 1–2 focused hours on most days, no paid API and a browser audience. These are planning choices. The estimated **27 hours** exclude optional workshop time, waiting for feedback and any stretch feature. If you have less time, follow the cuts in the last column.

| Phase | Dates in IST | Budget | Deliverable | Cut first |
|---|---|---:|---|---|
| 0 | Dec 28–29 | 1.5 h | Paper trial and scope decision | Extra interviews |
| 1 | Dec 30–Jan 1 | 4 h | Exact checker, parser and tests | Chain longer than two lines |
| 2 | Jan 2–3 | 3 h | Playable numerical experiment | History beyond current round |
| 3 | Jan 4–6 | 5 h | Dynamic area model and repair | Dragging and animation, retain buttons |
| 4 | Jan 7–8 | 3 h | Transfer task and second example | Puzzle generator |
| 5 | Jan 9–10 | 3 h | QA and stable preview | Installability and offline reload |
| 6 | Jan 11–13 | 2.5 h | Pilot, observations and one retest | Delayed follow-up if unavailable |
| 7 | Jan 14–15 | 2 h | Fixes, documentation and release candidate | New features |
| 8 | Jan 16–17 | 3 h | Video, repository and Devpost submission | Extra editing effects |
| Buffer | Jan 18 | — | Verify submission and eligible forms | Further development |

**Stop rules.** If the checker is still unreliable on 3 January, constrain the input to a guided expression builder and label the limitation. If the visual is unfinished on 7 January, drop the second visual family. If the complete loop works on 10 January, freeze its scope and prioritize student feedback. A typed-only product is an intentional decision.

## Phase prompts

Use the following as a project brief in a **new, separate project folder** when you decide to start. Give your coding assistant the standing instructions and one numbered prompt at a time. Read the changes and run the acceptance checks. Explain each phase in your own words before moving on. The research and pilot phases require real human observations.

### Standing instructions for the coding assistant

```text
Read CounterProof.md. Work on the requested phase only. Inspect the current
repository before changing it. Preserve working features. Treat all claims,
research outcomes and completion states as unverified unless evidence exists.
Keep mathematical logic separate from UI. Use exact arithmetic for verdicts.
Run tests and a production build where applicable. Report changed files,
commands, actual outcomes, limitations and a two-minute manual check.
Give me a short explanation of the most important design choice and ask
one question that tests my understanding. Do not advance to another phase,
publish, contact anyone, submit forms or invent feedback.
```

### Phase 0 — Find the actual sticking point

**On paper.** Write `(x+3)² = x²+9`. Show the match at zero, ask whether it proves the statement and wait. Ask what number would test it. Sketch a 5 by 5 square split at 2 in both directions. Ask where the other twelve units went. Finally offer the patch `+12` and ask whether it always works.

Try it with a willing classmate or teacher if available. Ask “Which part was confusing?” and “How would you check a different example?” Avoid explaining until after the first answer. Keep only a brief anonymous note. Without a volunteer, do a self-walkthrough and label the need as a hypothesis.

```text
Phase 0. Prepare only a one-page scope note, a blank observation form and
a decision log. Use the six-step student experience in CounterProof.md.
List the claims that still need testing. Do not implement the app or fill
in any responses. Include an explicit cut list for a solo release.
```

**Exit check** — You can describe one specific mistake, one way the prototype could address it and one observable sign that the student understood.

### Phase 1 — Make the mathematics trustworthy

**Recommended stack.** TypeScript with Vite, a small React UI, native SVG, a unit test runner such as Vitest and a browser runner such as Playwright. Bundle dependencies locally. Keep the engine usable without a browser. If you already have a simpler stack you can explain, retain the same mathematical contract. No server or runtime AI is necessary.

**Model in plain language.** Every accepted expression becomes a list of whole-number coefficients, read from constant to highest power. For `x²+6x+9` the list is `[9,6,1]`. Addition combines matching positions. Multiplication combines every pair of entries at the sum of their indices. So `[3,1] × [3,1]` gives `[9,6,1]`. The middle entry receives 3 twice. That is also what the two rectangles show.

**Exact contract**

- Compare identities over all real x, using one-variable polynomials with integer coefficients. A result of “different” means they differ for at least one input. Two different polynomials can still agree at particular values.
- Begin with integer literals, x, parentheses, unary signs, addition, subtraction, multiplication and literal powers 1–4. Support common classroom notation such as `2x`, `2(x+1)`, `(x+1)(x-1)`, `x²` and `×`. Reject ambiguous adjacent numbers and unsupported syntax. Show the interpreted expression before judging.
- Use a bounded tokenizer and parser. Never execute the input as code. Exponents bind before unary negation. Parse `-x^2` as `-(x^2)`. Reject chained exponents, negative or zero powers, division, decimals, radicals, functions, other letters and incomplete input with a specific message. Do not silently change them.
- Proposed limits per expression are 120 characters, nesting depth 8, integer literals up to 999 and expanded degree up to 4 at each operation. Check limits before expensive operations. Use BigInt for coefficients and values. Display a friendly limit message and keep the draft if rejected.
- Expressions are compared as rewritten forms of the same quantity. Split a chain of at most five expressions by line or equality sign. Stop at the first unsupported or unequal adjacent pair. Never skip an invalid line. Solving an equation for x is outside scope. Label the editor “Check an identity or rewrite” and explain that distinction.
- Subtract the right coefficient list from the left and trim trailing zeroes. Represent zero consistently. All zero coefficients verify an identity in this domain. Otherwise calculate a witness by evaluating both original polynomials exactly at distinct integers, starting with 0, 1, 2, 3, 4. A nonzero polynomial of degree d has at most d distinct real roots, so d+1 distinct checks suffice to find a difference. A missing witness for a known nonzero difference is an internal error. Never turn that error into a pass.
- The interface can deliberately start with a matching value when one is known. Say “They match here.” A sign change or expression edit must clear stale attempts. Never infer the student's intent from an answer alone.

Suggested separation of responsibilities:

```text
src/math/      tokens, parser, syntax tree, coefficients, evaluation, witness
src/lessons/   supported patterns, prompts, examples, challenge generation
src/ui/        editor, value comparison, area model, repair, transfer
tests/         hand-checked cases, generated cases, browser journeys
docs/          design decisions, evidence summary, AI use and limits
```

```text
Phase 1. Set up the minimal TypeScript project and implement the pure
polynomial checker specified here. Return structured verified, different,
invalid-input and unsupported results. Keep the original syntax tree and
normalized coefficients. Include the earliest failing line pair, exact
left/right values and a witness when applicable. Write the test bank below
before connecting the UI. Test an independent syntax-tree evaluator against
coefficient evaluation. Show me the trace for (x+3)^2 versus x^2+9.
```

**Exit check** — You can explain why zero is a lucky match, why one failure is decisive, why matching coefficients proves the identity and how `-x²` differs from `(-x)²`. All essential engine fixtures pass.

### Phase 2 — Make a wrong answer interesting

Show a single central question with editable expressions and a large numerical comparison. Let students choose a prediction, enter a value with a keyboard or stepper, and compare two trials. Keep the displayed numbers large enough for a video. A deliberate “Find a value for me” action is available after the student has tried. It marks the trial as assisted. If the identity is true, present the coefficient proof instead of sending the student on an endless search.

```text
Phase 2. Build the live experiment screen. Use the real engine for every
displayed answer. Include an editable example, an integer trial input from
-20 through 20, two pinned trials, an optional witness hint and an exact
proof drawer. Separate the verdict at the selected number from the verdict
about all x. Reset old predictions and results on expression edits.
Make keyboard navigation, empty input, unsupported input and reset work.
Test a correct identity, a lucky match and a failure in the browser.
```

**Exit check** — Change the example to `(x+5)²` versus `x²+25`. At x = 2 the two sides show 49 and 29. The app must not repeat the old gap of 12.

### Phase 3 — Build the central visual experiment

For the guided family `(ax+b)²`, choose a from 1–3 and b from 1–6. Use the area view for x from 0–10, in whole steps. Draw a square of side `ax+b`. Split both edges at `ax`. A scale factor fits the entire diagram into its container. Keep that factor fixed while the learner moves x within a lesson, or label a resized diagram explicitly. Use dimension labels and accessible text for tiny regions.

| Region | Dimensions | Algebra | When a = 1, b = 3, x = 2 |
|---|---|---|---:|
| Large variable square | ax by ax | a²x² | 4 |
| Upper strip | ax by b | abx | 6 |
| Side strip | b by ax | abx | 6 |
| Constant square | b by b | b² | 9 |
| Whole square | (ax+b) by (ax+b) | a²x²+2abx+b² | 25 |

Only label two strips as missing if the submitted right side really equals `a²x²+b²` and the left has the supported structure. Otherwise show the exact numerical and coefficient comparison. A constant patch has a **signed residual**. Do not depict a negative residual as ordinary area. If x is negative, keep the symbolic result and explain the positive-length restriction. At zero, zero-width regions disappear and retain their text descriptions.

**Art direction.** Use a warm white page, deep ink text and a restrained blue for included areas. Hatch the missing pieces in amber. Use labels such as “counted” and “missing” so color is optional. Highlight a term and the corresponding shape together. Keep the formula above the model on phones. Provide a button for every drag action, visible focus, a reduced-motion setting and a plain text alternative. Keep the first screen free of dashboards and sign-in prompts.

```text
Phase 3. Implement the parameterized squared-sum lesson using the actual
syntax and coefficient checks. Draw the square and its four regions from
the same parameters as the algebra. Let the learner locate the missing
parts and repair the right side. Verify every repair symbolically. If a
constant patch matches only the current x, preserve it and generate a
counterexample to that patch. Support expression edits, tiny or zero areas,
negative trial values, keyboard use, reduced motion and the numerical
fallback. Test several a, b and x values, including x = 0 and a = 2.
```

**Exit check** — A learner can enter 12 at x = 2, discover why it fails elsewhere, and succeed with `3x+3x`. Altering the example must update the model or clearly switch to the fallback.


### Phase 4 — Check whether the idea transfers

Give the learner one fresh question before showing the diagram again. Require an expansion in standard polynomial form only when the prompt specifically asks for it. If the student simply repeats the original expression, distinguish “equivalent but still factored” from a wrong answer. Use syntax to check form, coefficients to check value. A valid rearrangement deserves credit.

The second lesson can use a mistake from Class 9 factorisation.

- Claim: `x²−9 = (x−3)²`. Both sides are zero at 3. At 5, they give 16 and 4.
- Ask the student to expand the proposed factors. Show `x²−6x+9` beside `x²−9`. Highlight the sign of the constant and the surviving middle term.
- Give the student the two slots in `(x □ 3)(x □ 3)`. Opposite signs cancel the middle terms. Allow either order.
- Ask for the factorisation of `x²−25` without the slots. A correct expanded expression alone does not finish a factorisation task.

```text
Phase 4. Add a fresh unassisted squared-sum question with feedback after
submission. Track first attempt and hint use separately in session memory.
Add the difference-of-squares sign lesson only after the main lesson passes.
Distinguish a correct value from a requested form. Give a specific,
nonjudgmental hint and allow retries. Defer the puzzle generator if time is
tight. Never grade free-text explanations automatically as mathematically
correct. Show a rubric or a model explanation after the learner responds.
```

**Exit check** — `(2x+3)²` entered unchanged receives “equivalent, expand it next.” Both `9+12x+4x²` and `4x²+12x+9` receive full credit. The first-attempt record survives a retry but clears on “Start fresh.”

### Phase 5 — Try to break the release

Run the test bank below. Test the app on the family PC in Firefox and a Chromium-based browser if available. Check a 360-pixel phone layout, a desktop layout and 200% zoom. Label viewport simulations separately from real-device tests. Tab through the entire core path. Disable animations and check that all information survives.

**Access and privacy.** A judge should reach the first example without an account, secret, payment or setup. No tracking scripts, student names or raw work in URLs. Keep progress in memory, offer reset and avoid saving free text. A locally bundled app can calculate after loading. Claim offline reopening only after a disconnected cold-reload test actually passes. Avoid adding a service worker in the final days if you cannot test updates.

```text
Phase 5. Audit the production build against the test bank. Write regression
tests for actual failures. Check that all math, labels, focus order,
keyboard controls, narrow layouts and reset behavior agree. Test the
public deployment path locally, including static assets loaded from a
subdirectory. Document exact checks run, failures, fixes, and checks still
unperformed. Do not publish. Mark every unrun check as untested.
```

**Exit check** — Zero known false mathematical verdicts on supported cases. Every critical flow works in a fresh browser session. If a feature is unreliable, narrow its scope and update visible help, tests and README together.

### Phase 6 — Observe real use

Use the [student pilot](#student-pilot) below. Prioritize the first unprompted attempt. If a learner gets stuck, ask “What were you trying to do?” before offering help. Record where an explanation or control failed. Change one thing, then retest it with a new problem.

```text
Phase 6. Prepare an empty tally sheet and a short usability checklist.
When I provide real anonymized counts, validate denominators and summarize
them as observations. Keep missing data visible. Separate independent
answers, assisted answers and my own tests. Suggest one change tied to
one observation. If no data exist, leave results blank. Never invent
testers, outcomes, quotes, testimonials, timings or improvements.
```

**Exit check** — Either one traceable observation and resulting design decision, or an explicit statement that learner testing has not yet happened. Automated accuracy tests are a separate form of evidence.

### Phase 7 — Turn the repository into an explanation

A judge opening the repository should find the live preview if available, local run commands, a 30-second reproduction, supported syntax, known limitations, test instructions, a diagram of the checker, credits and the AI disclosure. Use a screenshot of your real build with fictional inputs only. Keep the decision log short. Record an actual bug if one was found.

```text
Phase 7. Review the repository in a clean checkout. Write a concise README
based on the code that actually exists. Include exact install, run, test,
build and preview commands verified in this checkout. Document the engine,
visual restrictions and privacy behavior. Check credits, lockfile, broken
links, accidental personal details and secrets. Draft an AI-use record
that separates my stated work from generated work. Identify remaining
release blockers. Do not make the repo public or deploy it yourself.
```

**Exit check** — Someone following only the README can start the app, reproduce the 12-unit trap and rerun the tests. Confirm which instructions were independently tried.

### Phase 8 — Record and submit

Use the timed demo below. Record the functioning release candidate. If you show a test count or pilot result, keep the underlying evidence available. Use only assets you have rights to use. Narration with captions is sufficient. No face camera is necessary for the proposed demo.

```text
Phase 8. Compare the actual release against the official event checklist
and the demo plan. Draft Devpost text only from verified facts. Flag
unconfirmed statements and remove unsupported claims. Create a short
shot list using the current interface. Check the public repository and
video links if supplied. Do not post, submit, or attest on my behalf.
```

**Exit check** — Verify the submitted status, not just the project draft. Save the confirmation privately. Reopen both links signed out and confirm the first seconds of the video contain the division.

---

## Test bank

These are expected answers for future implementation. A green test suite should be earned by running it. The table itself is not an execution report.

| ID | Input or action | Expected result |
|---|---|---|
| 01 | `(x+3)^2` vs `x^2+9` | Different. At 0, 9 = 9. At 2, 25 ≠ 13. Difference 6x. |
| 02 | `(x+3)^2` vs `x^2+9+12` | Match at 2. At 1, 16 ≠ 22. |
| 03 | `(x+3)^2` vs `x^2+3x+3x+9` | Verified. Coefficients [9,6,1]. |
| 04 | `(2x+3)^2` vs `4x^2+9` | At 2, 49 ≠ 25. Missing area 24. |
| 05 | `(2x+3)^2` vs `9+12x+4x^2` | Verified and fully expanded. |
| 06 | `x²-9` vs `(x-3)^2` | At 3 both zero. At 5, 16 ≠ 4. |
| 07 | `x^2-9` vs `(x-3)(x+3)` | Verified. Reverse factor order also passes. |
| 08 | `-x^2` vs `(-x)^2` | At 2, −4 ≠ 4. |
| 09 | `(x+2)^2` vs `2x^2+x+6` | Matches at 1 and 2. At 3, 25 ≠ 27. |
| 10 | `x(x-1)(x-2)(x-3)` vs `0` | Matches 0 through 3. At 4 the left side is 24. |
| 11 | `(x+3)^2 = (x+3)(x+3) = x^2+9 = 9+x^2` | The first broken transition is line 2 to line 3. |
| 12 | `x-x` vs `0` and `3` vs `4` | Verified zero polynomial, then unequal constants. |
| 13 | `x/x`, `sqrt(x)`, `x^0`, `x^5`, `xy`, `0.5x` | Clearly unsupported, no verdict. |
| 14 | Blank line, unmatched parenthesis, `x++`, `2 3`, overlong input | Actionable input feedback. No crash, fabricated correction or stale result. |
| 15 | Evaluate the first example at −2 | 1 ≠ 13. Suppress unsigned area interpretation for this trial. |
| 16 | Change b from 3 to 5 and use `x^2+25` | At x = 2 the gap is 20. Old trials no longer appear. |
| 17 | Supply a valid but unrecognized pair such as `x^3+x` and `x^3` | Exact comparison works. No unrelated rectangle story. |
| 18 | Repair, reset, then open another sample | No prior hint flags, answers or predictions leak into the new round. |

**Generated tests.** For every a in 1–3, b in 1–6 and x in 0–10, independently sum the four areas and compare with `(ax+b)²`. This gives 198 diagram cases. Exercise at least 100 seeded small expressions if time permits. Compare direct evaluation of the syntax tree with evaluation of the normalized coefficients. Store the failing seed. For each claimed witness, independently substitute the value into both expressions. Test input rejection at every limit and a few steps beyond it.

**Manual browser journeys.** Complete one round using keyboard only. Paste a multi-line derivation. Change a term after seeing the result. Try a different correct form. Refresh the launch URL. Use a narrow window. Turn off the network after loading and try another experiment. If a check fails, preserve a minimal reproduction and a fix before advertising that feature.

## Student pilot

### A practical 8–10 minute session

This is a small formative classroom exercise, not a controlled efficacy study. Aim for 3–5 willing learners if practical. Ask a teacher or guardian to coordinate and use appropriate permission. Participation should be optional and unrelated to marks. Avoid names, school details, contact information, faces, recordings and public raw answers. Keep only anonymous totals and observations. Respect a decision to stop.

1. **Before, two minutes.** Give one form below on paper. Allow independent reasoning. Ask the student to show a number that breaks the claim, repair the rule and explain the missing term.
2. **During, four minutes.** Use the `(x+3)²` lesson. Observe whether the learner discovers the failed constant patch. Record if they needed a hint. Do not use either test form as a worked example.
3. **After, two minutes.** Give the other form without the app or help. Alternate which form comes first across learners when possible.
4. **Usability, one minute.** Ask “Which part changed your mind?” and “Where did you expect to click next?” Record a brief paraphrase with permission.
5. **Optional follow-up after 24–48 hours.** Use Form C without a hint. Count returned attempts separately. Never assume that missing responses were successes or failures.

| Form | Claim to examine | One possible counterexample | Correct expansion |
|---|---|---|---|
| A | `(x+4)² = x²+16` | x = 1 gives 25 ≠ 17 | x² + 8x + 16 |
| B | `(x+5)² = x²+25` | x = 1 gives 36 ≠ 26 | x² + 10x + 25 |
| C | `(3x+2)² = 9x²+4` | x = 1 gives 25 ≠ 13 | 9x² + 12x + 4 |

Keep the answer columns hidden from learners. A and B test a nearby variation. C adds a coefficient and is harder, so its result cannot isolate memory loss. If you use C, avoid showing that precise item earlier.

**Scoring, 0–3 per form** — Award one point for a valid numerical disproof with both values, one for an equivalent correct expansion and one for explaining that multiplication creates two cross products. Accept a verbal explanation or a diagram. Score each component independently. Record first attempts only for the primary measure.

| Measure | Before | After | Follow-up if available |
|---|---|---|---|
| Independent attempts | ___ | ___ | ___ |
| Valid counterexample | ___ / ___ | ___ / ___ | ___ / ___ |
| Correct expansion | ___ / ___ | ___ / ___ | ___ / ___ |
| Explains both cross products | ___ / ___ | ___ / ___ | ___ / ___ |
| All three demonstrated | ___ / ___ | ___ / ___ | ___ / ___ |

For a paired comparison, tally only those who completed both initial forms and report how many did so. Report small samples as counts. Keep the follow-up denominator explicit. Prior exposure, practice, teacher help and different difficulty can all affect results. If nobody improves, describe where the design fell short and what changed. If no learners are available, show the technical tests and say learner impact remains unmeasured.

**Decision log template**

```text
What I observed:
What I thought might explain it:
One interface or teaching change:
How I checked that change:
What is still uncertain:
```

## Demo

### Target length 2 minutes 30 seconds

The event's Devpost overview requires the division at the beginning for prize eligibility [1]. Put it on screen and say it first. Use the following as a rehearsal guide and adjust every statement to the release you actually built.

| Time | What appears | Suggested narration or action |
|---|---|---|
| 0:00–0:12 | Division and live example at x = 0 | “Middle/High School division. Both sides give nine. If I checked my algebra like this, I might think I was right.” |
| 0:12–0:28 | Pick a prediction, change x to 2 | “One check can fool us. At two, the same rule gives twenty-five on one side and thirteen on the other.” |
| 0:28–0:50 | Highlight each missing rectangle and its product | “Here are the missing twelve units. Each rectangle came from multiplying x by three. We did that twice.” |
| 0:50–1:08 | Enter +12, then try 1 | “Adding twelve fixes this example. Watch what happens at one. My patch stayed the same size, but the missing area changed.” |
| 1:08–1:27 | Repair with 3x + 3x and open exact check | “Both sides now have identical coefficients. That verifies this polynomial identity for every real x.” |
| 1:27–1:45 | Change coefficients and try a fresh task | Demonstrate that the model responds to a new input. Show which responses count as independent. |
| 1:45–2:02 | Small code excerpt, coefficient arrays and a real test | Explain parsing, exact arithmetic and the difference between a witness and a proof. Mention the deliberately limited input domain. |
| 2:02–2:17 | An actual pilot observation and change, or actual technical evidence | Give real counts with a limitation, or explain what learner validation is still needed. |
| 2:17–2:30 | Working app, AI disclosure and close | Explain one decision you made, how AI helped and one thing you personally verified. End on a new challenge. |

Keep the equation large enough to read on a phone. Record live interactions and use captions. Record the stable version before trying any bonus feature. Watch the final upload signed out, with sound and then muted. Check the runtime, first words and legibility.

### Questions to rehearse without AI

- **Why is that student's first check misleading?** Two different expressions may agree at particular values. An identity must agree everywhere in its domain.
- **Why can your tool claim an identity is true?** Every supported expression is converted into an exact polynomial. Equal corresponding coefficients imply the same value for every real x.
- **What makes this different from an existing checker?** Show how the learner's own constant repair passes one test, fails another and becomes a changing area they can explain. A live example is stronger than a novelty claim.
- **Why do negative values hide the diagram?** The checker handles negative integers, while this particular area construction uses ordinary nonnegative lengths.
- **How did you know it helped?** Give observed evidence and limits, or say you do not know yet. Accuracy tests establish calculation behavior only.
- **What part did you build or change yourself?** Use a real design decision, a commit and the test or observation behind it. Point to the AI-use record.

## Submission

### Contest requirements and checkpoints

- [ ] Confirm the correct division, country and applicable registration requirements on Devpost. Follow organizer instructions on event announcements and Discord. Compete on one team and submit one project.
- [ ] Keep authentic commits as work progresses. The build window runs from 19 December 2026, 10 am CST to 18 January 2027, 4 pm CST. Disclose any pre-existing material, what changed during the event and outside resources. Do not recycle a substantially identical past entry.
- [ ] Make the project code and real commit history available in a public GitHub repository. Check for private data, keys and unrelated files before publishing.
- [ ] Provide a public or judge-accessible 2–3 minute video that starts with the division and shows the idea, process and working product. Test the link without your login.
- [ ] Explain the student problem, the solution, tools, team members, limitations and AI assistance on Devpost. Include a live app link if available and tested.
- [ ] Submit through Devpost before **19 January 2027, 3:30 am IST**. The same cutoff applies to workshop materials. Check for the final confirmation. No prize or score is guaranteed.

### Workshop points

The organizers list **3 points per verified eligible workshop, up to 21** [1–3]. Check the official [resources](https://cosmohacks.devpost.com/resources) and [recordings](https://www.youtube.com/@cosmohacks2026). Attendance requires the event form. If a time-zone conflict prevented live attendance, the published alternative requires explaining the conflict, watching the recording and submitting your own short takeaway. A missed session alone does not establish that exception.

The listed final workshop starts 18 January at 10:30 am CST, or **10 pm IST on 18 January**, just 5½ hours before the cutoff [12]. Recheck for changes. Keep the main submission independent of that session. For each eligible session, note the workshop title, attendance route, one specific idea you actually learned and whether the form was submitted. Never count points as awarded before verification.

### Devpost writing frame

**Working title** — CounterProof · Can you break your own algebra rule?

**One-line pitch** — A student tests a suspicious algebra rule, finds a number that breaks it, and repairs the missing pieces in a live diagram.

**Story outline**

1. Explain a real occasion when checking a number gave false confidence, or present the opening as a hypothetical example. Keep personal claims accurate.
2. Show the lucky match, disproof, patch and symbolic repair with one sequence of screenshots.
3. Describe the exact polynomial checker in plain language. Name the actual tools used and provide one worked example.
4. Report one real bug or confusing interaction, the change it prompted and what you checked afterward.
5. State what the evidence supports, where the app stops and what you would investigate next.

**AI-use template to complete truthfully**

> ChatGPT helped develop the project concept, review research and plan the implementation. During development I used [actual tools] for [specific assistance]. I personally [actual design, review, testing and implementation work]. I checked [specific claim] using [method]. The released app [describe whether AI runs inside it]. Its current limits are [verified limits].

Replace every bracketed field. Credit borrowed code and assets separately. If AI produced substantial portions of the code, say so. Never claim an unperformed study or a contribution you cannot explain.

### Final decision

If time runs short, protect the complete opening experiment, the exact checker and the two-minute explanation. The strongest version lets a judge invent a new input, see the checker respond correctly and understand how a student can learn from the failure.

## Sources

Checked 28 December 2026. Event details can change. Recheck the organizer pages before submitting. Research below motivates design choices and does not establish CounterProof's effectiveness.

1. [Cosmo Hacks 2026 on Devpost](https://cosmohacks.devpost.com/) — overview, prize eligibility, demo opening, repository history and workshop cap.
2. [Official competition rules](https://cosmohacks.devpost.com/rules) — eligibility, original work, tools and deadline.
3. [Organizer judging rubric](https://www.cosmohacks.com/judging.html) — scoring, evidence, tie-breakers and workshop procedure.
4. [Organizer builder guide](https://www.cosmohacks.com/builder-guide.html) — README, demonstration and submission advice.
5. [Mathway, Check My Work](https://www.mathway.com/check-my-work) — existing first-error detection.
6. [GeoGebra Math Practice](https://help.geogebra.org/hc/en-us/articles/15089771663645-Introducing-GeoGebra-Math-Practice) — interactive algebra, visual hints and feedback.
7. [FourFerries, My Math Checker](https://fourferries.com/en/automatic-checking/mymathchecker/) — checking individual derivation steps.
8. [Booth et al., 2013, Learning and Instruction](https://doi.org/10.1016/j.learninstruc.2012.11.002) — correct and incorrect examples in algebra. Evidence summary based on the abstract.
9. [Encouraging students to explain their ideas when learning mathematics, 2024](https://doi.org/10.1016/j.jmathb.2024.101192) — structured explanations and evidence on transfer. Evidence summary based on the abstract.
10. [IES practice guide on instruction and study](https://ies.ed.gov/ncee/wwc/practiceguide/1) — visual representations and review.
11. [IES practice guide on middle and high school algebra](https://ies.ed.gov/ncee/wwc/PracticeGuide/20) — analysing solved examples and evidence ratings.
12. [Official event resources](https://cosmohacks.devpost.com/resources) and [dates](https://cosmohacks.devpost.com/details/dates) — session schedule and submission deadlines.
