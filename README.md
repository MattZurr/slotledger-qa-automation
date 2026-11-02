# SlotLedger — QA Automation Portfolio

[![CI](https://github.com/MattZurr/slotledger-qa-automation/actions/workflows/ci-pages.yml/badge.svg?branch=main)](https://github.com/MattZurr/slotledger-qa-automation/actions/workflows/ci-pages.yml)

**SlotLedger is a small room-booking application built as a practical QA automation project.** It lets users reserve one of two rooms, prevents overlapping bookings and preserves reservations in browser `localStorage`.

The application is deliberately simple; the focus is on **turning business requirements and risks into reliable automated checks**, including invalid input, corrupted stored data and persistence failures—not just happy-path tests.

**[Live demo](https://mattzurr.github.io/slotledger-qa-automation/)** · **[Playwright tests](e2e/booking.spec.ts)** · **[Vitest tests](src/validation/bookingValidator.test.ts)** · **[GitHub Actions](https://github.com/MattZurr/slotledger-qa-automation/actions/runs/41434988731)** · **[QA assessment](docs/QA_RELEASE_CHECK.md)**

![SlotLedger room-booking interface](docs/screenshots/slotledger-demo.png)

## What I test and why

My approach is **risk-based**: I identify what can go wrong in a booking workflow, define expected behavior and verify it at the appropriate level.

| Area | Business risk | Test approach |
| --- | --- | --- |
| Booking conflicts | Double-booking a room | Overlapping, adjacent and independent room/date scenarios |
| Input validation | Accepting invalid dates or time ranges | Boundary and negative tests for dates, times and permissions |
| Persistence and identity | Lost reservations or incorrect booking IDs | Reload, stored-record validation, duplicate IDs and next-ID generation |
| Storage failures | Silent data loss or inconsistent UI state | Malformed data, simulated read/write failures and retry behavior |

**Example defect:** An earlier storage validator accepted a time such as `9:00`, while overlap detection relied on the fixed-width `HH:mm` format. This could cause a conflicting booking to be missed. Storage loading now rejects that invalid format, and [regression tests](src/storage/bookingStorage.test.ts) protect the rule.

## Automated tests and evidence

**Latest verified CI — 2 November 2026 (`1569fb0`):**

- **95/95 Vitest tests passed** — business validation, booking creation and storage behavior.
- **17/17 Playwright tests passed** — end-to-end flows in Chromium.
- **Production build passed**, and the Playwright report was uploaded.
- **GitHub Pages deployment succeeded.**

Evidence: [GitHub Actions run 41434988731](https://github.com/MattZurr/slotledger-qa-automation/actions/runs/41434988731) for commit [`1569fb0`](https://github.com/MattZurr/slotledger-qa-automation/commit/1569fb095bc882c800301b43fee86d6d1f047c24).

Vitest covers business logic and storage handling. Playwright verifies browser interactions and persistence, including failure scenarios. The CI browser suite runs against a local Vite server; a **separate hosted-demo smoke check** was completed on 20 October 2026. CI success alone is not presented as full production or cross-browser validation.

For the detailed risk assessment, verified evidence and remaining gaps, see [QA Release Check](docs/QA_RELEASE_CHECK.md).

## Tech stack and project structure

**TypeScript · Playwright · Vitest · Vite · GitHub Actions · HTML/CSS · localStorage**

| Location | Purpose |
| --- | --- |
| [`src/validation/`](src/validation/) | Booking rules, validation and unit tests |
| [`src/storage/`](src/storage/) | Storage validation, persistence and tests |
| [`e2e/booking.spec.ts`](e2e/booking.spec.ts) | Browser regression scenarios with a shared [BookingPage](e2e/pages/BookingPage.ts) for reusable UI actions |
| [`.github/workflows/ci-pages.yml`](.github/workflows/ci-pages.yml) | Automated checks and deployment |

## Run locally

Requires **Node.js 22.12+ (22.x)** and npm.

```bash
npm ci
npx playwright install chromium
npm run test:run       # Vitest
npm run test:e2e       # Playwright (starts the test server)
npm run build          # TypeScript check and production build
npm run dev            # Open the app locally
```

The app uses browser-local storage and requires no backend or credentials.

## Scope and limitations

SlotLedger is an **educational single-user demo**, not a production booking service. It has fixed rooms and a sample user, with no authentication, shared database or cross-device synchronization. Browser E2E coverage currently targets Chromium. Further limitations and the reported dependency findings are described in the [QA assessment](docs/QA_RELEASE_CHECK.md).

## Development approach

I built SlotLedger as a hands-on project to develop and demonstrate my QA automation skills.

- **My work:** I implemented the TypeScript booking logic, wrote the Vitest and Playwright tests, identified risks and defined expected outcomes. I used AI explanations, examples and review feedback while learning and debugging.
- **AI-generated work:** The HTML/CSS interface and visual assets were generated by AI.
- **Collaborative work:** AI also assisted with project tooling, GitHub Actions configuration and documentation. I reviewed the results and decided what to include.
