# CounterProof | Phase 0 decision log

**Status** — Proposed design based on the brief, source review and a desk walkthrough. No participants, implementation, test results or learning outcomes. AI assisted with research, arithmetic review and drafting these three planning documents.

## Event constraints

The planned solo entry addresses student life through algebra practice. Middle/High School covers ages 13–18. Confirm individual eligibility, country and registration separately. Enter one team and one project. The build window starts 19 December 2026 at 10 am CST and closes 18 January 2027 at 4 pm CST (19 January at 3:30 am IST). Keep the earlier internal target of 17 January at 7 pm IST. [Rules](https://cosmohacks.devpost.com/rules)

Preserve real commit history from the outset. This folder was outside Git at review. Plan for public GitHub code and history, credit prior material and outside sources, disclose AI assistance and explain the work. Open the 2–3 minute demo with the division for prize eligibility, then show the idea, development and working lesson. Submit via Devpost. Eligible workshops add 3 points each up to 21 with verification. Recording credit requires a time-zone conflict, explanation and takeaway by the same deadline. [Event overview](https://cosmohacks.devpost.com/)

Each criterion carries 20 points. In tie-break order, demonstrate impact/theme fit through a fresh learner task, functionality through an edited example and technical implementation through an exact trace. Show creativity in the failed patch and presentation through one legible walkthrough. [Judging rubric](https://www.cosmohacks.com/judging.html)

## Research behind the choices

- [Mathway](https://www.mathway.com/check-my-work) already flags the first faulty step. Lead with the learner testing their own patch. Product overlap leaves novelty unresolved.
- [Booth et al.](https://doi.org/10.1016/j.learninstruc.2012.11.002) report conceptual gains from explaining examples during guided equation practice. Try asking why the patch fails. The study used a different task. The [IES algebra guide](https://ies.ed.gov/ncee/wwc/PracticeGuide/20) rates evidence for solved-work analysis as minimal.
- Link each piece to a multiplication and a verbal description, consistent with [IES guidance](https://ies.ed.gov/ncee/wwc/practiceguide/1). Ask for an explanation before revealing the expansion. The [2024 review](https://doi.org/10.1016/j.jmathb.2024.101192) finds stronger support for immediate benefits than delayed procedural transfer. Both article summaries rely on abstracts. Retention remains open.

## Desk walkthrough and proposed safeguards

**Keep the exact checker.** In ascending powers the original difference is [0, 6], so zero hides the error. At two the gap is 12. After the patch the difference is 6x − 12, zero at two and −6 at one. The rectangles still total positive 6 at one. Label the extra 6 as an overcount alongside the diagram. Adding 3x twice instead gives zero difference for every x.

**Separate three questions.** A trial compares values at one x. Identity comparison subtracts signed integer coefficient lists using BigInt, trims high zeroes and represents zero as [0]. Requested form depends on the original syntax tree. An unchanged square is equivalent but unexpanded. Accept reordered terms. Decide explicitly whether collecting like terms is requested before grading split terms.

**Bound arithmetic as well as syntax.** Keep the brief’s 120 characters, depth 8, literals through 999, powers 1–4 and degree ≤4 at every operation. Degree alone misses repeated fourth powers of constants. As a provisional additional limit, cap intermediate coefficient magnitudes at 4,096 bits and bound displayed results. Check during multiplication and powering. Report a limit with the draft intact. Revisit the cap after boundary tests. Keep parse errors, unsupported input and internal failures separate from verdicts.

**Separate witness search from teaching order.** A nonzero degree-d polynomial has at most d distinct real roots. Checking 0 through d therefore finds a failure. For the patch the first failure is zero, where both strips vanish. Prefer one for the guided demonstration. Independently substitute witnesses in both original trees. A failed search despite unequal coefficients signals an internal error. Never infer equality from a few lucky trials.

**Gate the visual.** Require the left-hand square structure with a = 1–3 and b = 1–6, and verify the original right side equals a²x² + b² before calling two strips missing. Retain that baseline separately from repairs. Use fixed scale for integer x from 0 to 10, text for collapsed regions and exact comparisons elsewhere in the trial range −20 to 20. A correct but unfamiliar rewrite must still receive the exact verdict.

**Protect attempts.** Editing the base claim starts a new round. Moving x preserves a patch. Retrying a transfer answer preserves the first submission and whether help preceded it. Reset clears the session. Keep progress in memory, without names, tracking or saved explanations. A human can assess explanations.

## Claims still to test and decisions they affect

| Hypothesis or risk | Evidence to seek | Decision if it fails |
|---|---|---|
| A lucky match persuades learners | First prediction and reason before any hints | If already understood, shorten prediction and focus on products |
| Learners can connect both strips to multiplication | Two distinct products identified without prompting | Link one rectangle at a time to the corresponding factors |
| Changing x exposes the constant repair | Learner tests +12 elsewhere and replaces it with a variable term | Preserve two trials side by side and ask which quantity changes |
| Understanding transfers | Unseen counterexample, expansion and explanation scored separately | Identify the missing component before adding another topic |
| The checker and diagram agree | Later run the 18 fixtures, 198 area combinations, independent tree evaluations and limit cases | Narrow unreliable input to a guided builder by Jan 3 |
| The loop is usable independently | Later observe keyboard use, small screens, zoom, reset and hint timing | Cut the second visual by Jan 7 if needed. Freeze the working loop Jan 10 |

An expansion alone cannot demonstrate disproof. The form therefore asks for both. Keep Phase 6 A/B items unseen and report assistance and missing attempts separately. Form C changes difficulty, so delayed results cannot isolate forgetting. Small observations can guide a revision without establishing causality.

## Decision after a real observation

- What I observed ______________________________________
- Possible explanation __________________________________
- One teaching or interface change _________________________
- How I checked the change ______________________________
- What remains uncertain _________________________________
