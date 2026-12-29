# Enhancement phase 3 · Learning report

## Two-minute check

1. From the initial Algebra screen open Practice. Submit 4x²+9 for (2x+3)². Open Learning report. Expect one problem attempted, zero solved and one possible missing cross term pattern.
2. Return to practice, choose Show hint and submit 4x²+12x+9. Reopen the report. The problem now shows a repair. Its original first answer still counts as incorrect. The all-answers breakdown includes one correct answer with help.
3. Export anonymous JSON and inspect the counts. Use the recommendation to start an investigation, keep a trial, then open the report and resume. The trial should still be there.
4. Choose Start fresh and reopen the report. The empty view has no detections and export is disabled.

## Interpreting the numbers

The [report logic](../src/lessons/report.ts) groups checked submissions by problem within one Practice session. Each of the original square, signed expansion, sign selectors and factorisation tasks has a stable identity. Each adaptive investigation and transfer gets its own identity. The free experiment, optional diagnosis follow-ups, predictions, slider trials, explanations and other topic labs are outside these totals.

- A problem enters the denominator on its first submission, including a nonblank invalid expression. A correct answer at any point counts it as solved once. A later retry cannot change the first result.
- Independent first answers come from the square, factorisation or fresh transfer tasks before opening a hint or model on that problem. A clue opened before a fresh transfer puts the first answer in the assisted group. Sign lesson steps and adaptive investigations are guided. Repeated adaptive exercises are reviews. The four groups are mutually exclusive.
- The all-answers comparison includes retries and groups submissions by explicit hints or model use. This cannot measure outside help or the effect of passive feedback.
- Detections count individual flagged submissions, including repeated attempts. A later correct answer closes earlier detections on that same problem. Each pattern counts at most one repair per problem. A new mistake can reopen a previously repaired problem. A repair alone cannot establish lasting understanding.
- The queue follows the adaptive lesson rules. A pattern can remain queued after a repair. Recommendations resume in-progress work, offer transfer after guided success, then follow the adaptive queue or skill rotation. Completed transfers include assisted and review tasks.

The [view](../src/ui/Report.tsx) downloads a local JSON file on request. It contains totals, per-pattern counts, adaptive level, queue and suggestion. It omits raw answers, explanations, problem identifiers, timestamps, expressions and event history. No report is sent to a server. Start fresh or reload clears the in-memory practice data. Files already downloaded remain on the device.

## Automated checks

The production build and 70 Node tests passed with npm.cmd test. All 62 Playwright cases passed with npm.cmd run test:browser in Chromium and Firefox. Report checks cover unfinished attempts, first-answer preservation, hints, repairs, queue recommendations, focus restoration, resume, reset and JSON downloads. The populated screen fit at 1280, 640 and 360 CSS pixels. The narrow-screen axe scan reported no violations. These checks used scripted inputs and provide no evidence of learning outcomes.
