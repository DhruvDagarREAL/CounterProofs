# Release review

## Reproduction and evidence

With no existing Git commits, the review used a temporary Git index and checkout-index to export the project into an empty folder. The user's normal index was untouched. Windows, Node 26.13.1 and npm 11.20.0 were used.

- npm ci installed the locked dependencies. npm test rebuilt the engine and site and passed 35 test groups.
- npm run test:browser passed all 48 cases. The browser runner reused port 4173. Its JavaScript and CSS asset hashes matched the clean build. A separate clean production preview ran on port 4188.
- The local development server and clean preview both reproduced the constant repair at 2, the overcount of 6 at 1 and the successful 3x+3x repair. These checks were automated. Independent reproduction by another person is pending.
- The test bank includes 198 area cases and 250 seeded expressions. The [QA report](phase-5-qa.md) documents the multiline paste defect, regression coverage and offline limitations.
- The release review found no obvious credentials in the selected project files. Build outputs, environment files, browser profiles and test artifacts are excluded. Check commit metadata before publishing because the local Git identity includes a personal email.

## Event checklist

The working division is Middle/High School. Confirm age, country, registration, team membership and applicable permissions. Each person enters with one team and one project. The build period starts 19 December 2026 at 10 am CST. The Devpost cutoff is 18 January 2027 at 4 pm CST, equivalent to 19 January at 3:30 am IST. Target 17 January at 7 pm IST. [Official rules](https://cosmohacks.devpost.com/rules)

| Item | Status and remaining action |
|---|---|
| GitHub repository | [CounterProofs](https://github.com/DhruvDagarREAL/CounterProofs) contains the first project snapshot following local development. Individual development phases predate this snapshot. Disclose the timeline and identify any prior work. |
| Demo | [Captioned recording](CounterProof-demo.mp4) for the planned division. Verify playback and signed-out access for the final submission link. |
| Description | Draft in [submission notes](submission.md). Confirm team names, personal contributions, outside material and work dates. |
| Impact | The app addresses student algebra practice. Learner testing is pending. Report technical checks only. |
| Workshop credit | Unconfirmed. Count only eligible verified sessions. Forms and required recording takeaways share the project deadline. |
| Submission | Pending. The entrant should submit via Devpost, verify submitted status and keep confirmation private. |

The 2–3 minute video must begin with the division for prize eligibility. The organizers ask for code history and an explanation of AI use. [Event overview](https://cosmohacks.devpost.com/)

The demo shows student relevance through the initial mistake, functionality through edited inputs, technical implementation through coefficient comparison, creativity through the failed patch and presentation through a complete worked example. [Judging rubric](https://www.cosmohacks.com/judging.html)
