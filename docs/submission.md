# Devpost draft

## CounterProof · Can you break your own algebra rule?

A student tests a suspicious rule, finds a number that breaks it and repairs the missing pieces in an interactive square.

### Inspiration

At x = 0, both sides of (x + 3)² = x² + 9 give 9. What would make a student question a rule after a successful check?

### What it does

CounterProof lets learners predict, test and pin two trials. At x = 2, the difference is 12. Adding 12 seems to fix everything until x changes to 1. The rectangles shrink while the repair stays fixed. Selecting each rectangle reveals one multiplication, and adding both products repairs the identity.

Practice records the first expansion before hints become available. Other guided experiments explore functions, sine, cosine and coordinate geometry.

### How it works

A TypeScript parser converts supported expressions into trees. The checker expands each tree into exact integer coefficients. When the coefficients differ, it searches for a counterexample and checks the result by substituting directly into both trees. React and SVG connect each product to its region. Vite bundles the site for a browser.

### A challenge and a fix

A browser could flatten a multiline paste into a product. CounterProof now opens a step checker that preserves the lines and identifies the first broken transition. Regression tests cover blank steps and the order of failures.

### Testing and limitations

The release check passed 35 automated test groups and 48 browser cases across Chromium and Firefox. The editable engine covers integer polynomials in one variable through degree four. The four additional topics have guided examples. Student learning outcomes remain unmeasured. A future pilot would check whether learners can explain both cross products on a fresh problem.

### AI and tools

ChatGPT and Codex supported lesson planning, research review and substantial implementation, including the math engine, interface, automated tests and demo materials. The local demo uses synthetic narration and scripted interactions. Math checks run locally using the bundled code.

## Recording plan

| Time | Screen and action |
|---|---|
| 0:00–0:20 | State Middle/High School division first. Show the match at zero, predict and pin. |
| 0:20–0:50 | Compare 25 with 13. Separate the square and highlight the products. |
| 0:50–1:20 | Try 12, change x to 1 and enter 3x+3x. |
| 1:20–1:40 | Inspect the original coefficient gap and change the constant to 5. |
| 1:40–2:00 | Submit an unchanged expression, request a hint and retry in a different term order. |
| 2:00–2:20 | Animate the sine claim and show a repair. Disclose AI assistance. |
| 2:20–2:30 | Return to the square, explain the evidence boundary and close with a question. |

## Before copying the draft

Confirm team names, division, personal work, prior material and the dates of development. Add the actual repository and demo links. Include a hosted app link only if available and tested. Keep the recording plan and these review notes outside the submission text.
