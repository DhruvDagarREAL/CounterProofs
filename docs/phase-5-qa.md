# Phase 5 · Production QA

The local build passed its core acceptance checks. No false mathematical verdict remains known in the tested domain. These are technical checks only. No learner results were collected or inferred.

## Reproduce on Windows

Run from the project folder with Node and npm. Use a free port 4173 or the current project’s production preview on that port.

```powershell
npm.cmd ci
npx.cmd playwright install chromium firefox
npm.cmd test
npm.cmd run test:browser
```

The first two commands are setup for a clean checkout. This audit used existing dependencies plus the new axe dependency and Playwright Firefox. The test command type-checks, compiles, builds dist/site with relative assets and runs the Node tests. Browser projects run the same 24 tests each. Run `npx.cmd playwright test tests/qa.spec.mjs` for the eight Phase 5 checks alone.

## Results

| Check | Observed |
|---|---|
| Build and Node | 35/35 groups passed. Fixtures 01–17, 250 seeded expressions at 41 integer inputs each, 198 square layouts, repair and form checks, all four new topic sliders across their full grids. |
| Browser journeys | All 48 combinations passed across runs. First full run had 47 passes and one Firefox synthetic paste failure. After correcting only the event fixture, all eight QA cases passed on rerun. |
| State and reset | Fixture 18 covered across the repair/reset, edited example, assisted trial and Start fresh tests. A new session loses practice entries. |
| Keyboard | Tab, arrows, Space, Enter, Escape and Ctrl+A took the opening trial through proof, strip selection, failed patch, retry and independent expansion in both browsers. |
| Layout | 1280, 640 and 360 CSS pixel widths in Chromium and Firefox, simulated viewports. No document-wide overflow on five opening labs and Practice. |
| Zoom | Separate full Chromium test used a temporary profile and local test extension calling chrome.tabs.setZoom at 2. The measured viewport went from 1262 to 631 CSS pixels with devicePixelRatio 2. All five labs fit at 631. |
| Accessibility | No axe violations reported on the five initial topic views or initial Practice at 360px with reduced motion. Playback hidden, manual input available. Also tested small strip controls and the motion toggle. No accessibility certification implied. |
| Static deployment | Vite preview on loopback under /CounterProof/ loaded, refreshed and switched topics. No unexpected asset requests or HTTP errors observed during the online subdirectory journey. |
| Privacy | Test explanation stayed out of the URL. No local or session storage entries or cookies observed. Reload cleared the text. Browser history stores only the selected topic from the app. |
| Offline | Both browsers calculated and switched to Cosine after loading and disconnecting. The disconnected reload did not reopen Chromium. Firefox reached the lab in the same context. Do not promise offline launch. |

## Findings and fixes

- Chromium converted a two-line paste of x followed by x into a single input containing x space x. That means multiplication. Both base fields now intercept multiline or equality-separated pastes and open **Check steps** with the original boundaries. The checker names the first broken transition and preserves blank steps. It leaves the original experiment unchanged.
- Firefox ignored the synthetic event’s clipboardData constructor option. An isolated probe confirmed that it received an empty string. The test supplies the equivalent data and dataType as well. The app still uses the standard event clipboard data. The final regression uses synthetic paste events in both browsers.
- Added inset focus indicators to the experiment footer and disabled autocomplete and spellcheck on explanation drafts.

## Two-minute manual check

1. Set x to 2. Open Explore the square, select both strips and submit 12. Test 1, confirm 16 versus 22, then repair with 3x + 3x.
2. Open the fresh question, submit the unexpanded square, then a correct expansion. Confirm the first answer survives.
3. Return to Experiment. Paste `x`, `x` and `x+1` on separate lines into one expression field. Expect failure at steps 2 → 3. Close and confirm the original trial remains.

## Untested

Physical phones, Safari, screen readers, native Firefox clipboard integration, Firefox browser zoom at 200%, exhaustive accessibility of every interactive state, offline cold launch from a clean cache, public hosting, and learner impact. No publication or Phase 6 pilot took place.
