# SlotLedger — QA Release Check

## Assessment scope

- Evidence reviewed: 2026-11-02. Published CI/deployment evidence applies to commit `1569fb0`, including booking ID-limit protection, the partial BookingPage refactor and the Vitest discovery exclusion. The separate hosted smoke check was performed on 2026-10-20.
- Intended use: an educational portfolio demo with a fixed booker identity, two rooms and browser-local persistence.
- Local verification and the published CI/deployment passed for their respective revisions, as detailed below. The [live demo](https://mattzurr.github.io/slotledger-qa-automation/) was checked in an isolated Chromium context on 2026-10-20.

## Risks and existing test coverage

These are high-priority risks to the core flow, not claims of current defects. Test coverage below describes assertions in source; execution status is recorded separately.

| Risk and user impact | Existing coverage | Evidence gap |
| --- | --- | --- |
| Conflicting reservations undermine room availability. | [Vitest](../src/validation/bookingValidator.test.ts) covers overlap variants/boundaries; [Playwright](../e2e/booking.spec.ts) checks rejection and preservation of the original booking after reload, including a conflict against a booking loaded from storage. | No multi-tab consistency evidence. |
| A confirmed booking disappears after reload. | [Vitest](../src/storage/bookingStorage.test.ts) checks mocked JSON write/read; Playwright checks persistence and preservation of the original booking after a simulated write exception. A retry scenario verifies successful creation after a temporary write failure and both bookings surviving reload. | No actual browser quota-exhaustion coverage. |
| Invalid stored records compromise the list or subsequent validation. | Vitest checks JSON, structure, dates/times, identifiers and duplicate IDs; Playwright checks malformed JSON, an impossible stored date and duplicate IDs, including the load alert, blocked creation, hidden empty state and unchanged stored data. A simulated read exception also checks the blocked UI. | Other malformed stored fields remain untested in the browser. |
| Incorrect booking IDs compromise record identity or make saved data unreadable. | Vitest verifies the final safe booking ID and rejects further creation without mutating existing records. Playwright verifies next-ID generation after loading stored bookings with IDs 7 and 3, producing ID 8 while preserving existing records. Source review confirms ID-limit rejection returns before saving or updating the list. | No dedicated browser test for ID-limit rejection. |

## Execution evidence

Local verification on Windows: 95/95 Vitest tests passed on 2026-11-02 using `npm.cmd run test:run`, and the TypeScript/Vite production build passed on the same date. The Vitest configuration excludes `test-results/**` from test discovery. The full 17/17 Chromium suite passed on port 4174 on 2026-11-01 after the partial BookingPage refactor; application and E2E source remain unchanged since that run.

Published CI execution: [push-triggered run 41434988731](https://github.com/MattZurr/slotledger-qa-automation/actions/runs/41434988731) for commit [`1569fb0`](https://github.com/MattZurr/slotledger-qa-automation/commit/1569fb095bc882c800301b43fee86d6d1f047c24), on 2026-11-02. Job logs confirm npm ci, 95/95 Vitest across two files, the production build, Chromium installation and 17/17 Playwright tests on Ubuntu with Node.js 22.23.4. The `playwright-report` artifact was uploaded successfully. Pages artifact upload and deployment also succeeded.

| Check | Verified result and scope |
| --- | --- |
| Local Vitest | **95/95 passed** on 2026-11-02 with the standard test command, two source test files, including ID-limit boundaries |
| Local Playwright | **17/17 passed** on 2026-11-01, Chromium, port 4174, after the partial BookingPage refactor |
| Local production build | **Passed** on 2026-11-02, TypeScript and Vite |
| GitHub Actions | **Passed** at `1569fb0` on 2026-11-02: 95/95 Vitest, build, 17/17 Chromium and report upload |
| GitHub Pages deployment | **Passed** on 2026-11-02 for `1569fb0` |
| Hosted demo smoke check | **Passed** on 2026-10-20: create, reload persistence, overlap rejection and adjacent bookings |

The maintained local and CI Playwright suite targets a Vite development server. A separate hosted smoke check used an isolated Chromium context to create a booking, verify it after reload, reject an overlap and accept an adjacent booking; both saved bookings survived another reload. The page, JavaScript, CSS and favicon returned HTTP 200. No browser console errors or uncaught page errors were observed. This smoke check does not repeat the full E2E suite against the deployed application.

Report upload was verified through job steps/logs. HTML artifacts expire after seven days; the linked CI run records the execution results. These results do not establish cross-browser or production readiness.

## Product limitations and remaining gaps

- Fixed demo identity and rooms; no authentication, shared availability, cross-device synchronization, or edit/delete. Browser-local storage is not a durable shared booking service.
- Same-day bookings only. Storage checks structure/date/time/IDs, but does not re-check stored overlaps or current room membership.
- Chromium only; storage failure coverage includes malformed JSON, an impossible stored date, duplicate IDs, simulated read/write exceptions and retry after a temporary write failure. Actual quota exhaustion and other malformed stored fields remain gaps.
- Main-push CI, manual CI/deployment and successful report upload are verified. PR execution, report upload after failure and deployment blocking on failure remain unexercised.
- The 2026-11-02 CI npm ci step reported four dependency vulnerabilities (two moderate, two high). The install summary does not identify individual advisories; their applicability to the deployed demo has not been reassessed. An earlier assessment concerned source-map-js 1.2.1 in development tooling, which remains in the unchanged lockfile. No dependency fix was applied.

## Conditional release recommendation

The **conditional Go for an educational, single-browser demo** remains the product-scope recommendation, within the limitations above. Local tests/build, CI, deployment and the hosted smoke check passed. The public repository and live demo are available for portfolio review.

This recommendation does not cover production/shared room booking or establish dependency security. Confirmed loss of a saved booking, acceptance of a conflict during creation, or destructive handling of failed reads would mean **No-Go until corrected and reverified**. The reported dependency findings require a separate assessment.
