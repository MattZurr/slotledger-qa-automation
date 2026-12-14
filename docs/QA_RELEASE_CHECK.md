# SlotLedger — QA Release Check

## Assessment scope

- Evidence reviewed: 2026-12-14. Published CI/deployment evidence applies to commit `1beaa97`, which follows the addition of a Cypress suite to CI (`b9d9542`) and updates development dependencies to resolve the reported npm audit findings. The separate hosted smoke check was performed on 2026-12-14, after the `1beaa97` deployment.
- Intended use: an educational portfolio demo with a fixed booker identity, two rooms and browser-local persistence.
- Local verification and the published CI/deployment passed for their respective revisions, as detailed below. The [live demo](https://mattzurr.github.io/slotledger-qa-automation/) was checked in an isolated Chromium context on 2026-12-14.

## Risks and existing test coverage

These are high-priority risks to the core flow, not claims of current defects. Test coverage below describes assertions in source; execution status is recorded separately.

| Risk and user impact | Existing coverage | Evidence gap |
| --- | --- | --- |
| Conflicting reservations undermine room availability. | [Vitest](../src/validation/bookingValidator.test.ts) covers overlap variants/boundaries; [Playwright](../e2e/booking.spec.ts) checks rejection and preservation of the original booking after reload, including a conflict against a booking loaded from storage. [Cypress](../cypress/e2e/booking.cy.ts) checks that an overlapping submission is rejected and the original entry remains the only one. | No multi-tab consistency evidence. |
| A confirmed booking disappears after reload. | [Vitest](../src/storage/bookingStorage.test.ts) checks mocked JSON write/read; Playwright checks persistence and preservation of the original booking after a simulated write exception. A retry scenario verifies successful creation after a temporary write failure and both bookings surviving reload. Cypress inspects the saved `localStorage` JSON after creation, checks the list after reload, and stubs a write failure on a pre-seeded booking: the error is shown, the list keeps one entry and the raw stored value is unchanged. | No actual browser quota-exhaustion coverage. |
| Invalid stored records compromise the list or subsequent validation. | Vitest checks JSON, structure, dates/times, identifiers and duplicate IDs; Playwright checks malformed JSON, an impossible stored date and duplicate IDs, including the load alert, blocked creation, hidden empty state and unchanged stored data. A simulated read exception also checks the blocked UI. | Other malformed stored fields remain untested in the browser. |
| Incorrect booking IDs compromise record identity or make saved data unreadable. | Vitest verifies the final safe booking ID and rejects further creation without mutating existing records. Playwright verifies next-ID generation after loading stored bookings with IDs 7 and 3, producing ID 8 while preserving existing records. Source review confirms ID-limit rejection returns before saving or updating the list. | No dedicated browser test for ID-limit rejection. |

## Execution evidence

Local verification on Windows on 2026-12-14, after the dependency update: 95/95 Vitest tests, the TypeScript/Vite production build, 17/17 Playwright tests in Chromium, the Cypress TypeScript check and 4/4 Cypress tests in Chrome 158 (headless) passed. `npm audit` reported 0 vulnerabilities.

Published CI execution: [push-triggered run 49329966882](https://github.com/MattZurr/slotledger-qa-automation/actions/runs/49329966882) for commit [`1beaa97`](https://github.com/MattZurr/slotledger-qa-automation/commit/1beaa97116e82bba8ebf4e96195547b77b1dedc0), on 2026-12-14. Job logs confirm npm ci with 0 reported vulnerabilities, 95/95 Vitest across two files, the production build, 17/17 Playwright tests in Chromium and 4/4 Cypress tests in Chrome 158 (headless) on Ubuntu with Node.js 22.23.5. The `playwright-report` artifact was uploaded successfully. Pages artifact upload and deployment also succeeded.

| Check | Verified result and scope |
| --- | --- |
| Local Vitest | **95/95 passed** on 2026-12-14, two source test files, including ID-limit boundaries |
| Local Playwright | **17/17 passed** on 2026-12-14, Chromium |
| Local Cypress | **4/4 passed** on 2026-12-14, Chrome 158 headless; TypeScript check passed |
| Local production build | **Passed** on 2026-12-14, TypeScript and Vite |
| GitHub Actions | **Passed** at `1beaa97` on 2026-12-14: 95/95 Vitest, build, 17/17 Chromium, 4/4 Cypress and report upload |
| GitHub Pages deployment | **Passed** on 2026-12-14 for `1beaa97` |
| Hosted demo smoke check | **Passed** on 2026-12-14 (Chromium 156): create, reload persistence, overlap rejection and adjacent bookings |

The maintained local and CI Playwright and Cypress suites target a Vite development server. A separate hosted smoke check used an isolated Chromium context to create a booking, verify it after reload, reject an overlap and accept an adjacent booking; both saved bookings survived another reload. The page, JavaScript, CSS and favicon returned HTTP 200. No browser console errors or uncaught page errors were observed. This smoke check does not repeat the full E2E suite against the deployed application.

Report upload was verified through job steps/logs. HTML artifacts expire after seven days; the linked CI run records the execution results. These results do not establish cross-browser or production readiness.

## Product limitations and remaining gaps

- Fixed demo identity and rooms; no authentication, shared availability, cross-device synchronization, or edit/delete. Browser-local storage is not a durable shared booking service.
- Same-day bookings only. Storage checks structure/date/time/IDs, but does not re-check stored overlaps or current room membership.
- Browser coverage is limited to Chromium (Playwright) and Chrome (Cypress); storage failure coverage includes malformed JSON, an impossible stored date, duplicate IDs, simulated read/write exceptions and retry after a temporary write failure. Actual quota exhaustion and other malformed stored fields remain gaps.
- Main-push CI, manual CI/deployment and successful report upload are verified. PR execution, report and screenshot upload after failure, and deployment blocking on failure remain unexercised.
- On 2026-12-14, `npm audit` reported five findings (two moderate, two high, one critical) in development tooling: `cross-spawn` (via Cypress), `vite`, `source-map-js` (via Vite/PostCSS), `vitest` and `@vitest/mocker`. None of these packages is part of the built `dist/` output served by the demo. They were resolved with `npm audit fix` within the existing version ranges (lockfile only); the follow-up CI install reported 0 vulnerabilities. New advisories can appear later without any change to the repository.

## Conditional release recommendation

The **conditional Go for an educational, single-browser demo** remains the product-scope recommendation, within the limitations above. Local tests/build, CI, deployment and the hosted smoke check passed on 2026-12-14. The public repository and live demo are available for portfolio review.

This recommendation does not cover production/shared room booking or establish long-term dependency security. Confirmed loss of a saved booking, acceptance of a conflict during creation, or destructive handling of failed reads would mean **No-Go until corrected and reverified**.
