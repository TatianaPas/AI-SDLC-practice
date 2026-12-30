# Accountable MVP Build Plan

Build the MVP described in [intent.md](./intent.md) and [spec.md](../../spec.md), using the stack in [TECH_STACK.md](../../TECH_STACK.md). Use the selected [Sales Ledger mockup](../../mockups/02-sales-ledger.html) for the dashboard's visual direction.

## Files that change

Create the application and test files below. Update `docs/STATUS.md` after each phase with what works and the run/test commands.

| Area | Files and purpose |
|---|---|
| Root | `package.json` and lockfile for the npm workspace and `dev`, `seed`, `test` scripts; `pyproject.toml`, `uv.lock`, `.python-version` for Python 3.12 and uv |
| Backend | `backend/app/` for FastAPI, SQLite setup, SQLAlchemy Core tables, feature APIs/services, validation, business rules and sample-data seed/reset |
| Backend tests | `backend/tests/` for pytest unit and API/database integration tests on isolated temporary SQLite files |
| Frontend | `frontend/` for React, TypeScript, Vite, brand tokens, locally bundled fonts, shared UI/API helpers and dashboard, organization, contact, deal, activity and pipeline features |
| Frontend tests | Vitest tests beside feature and utility code |
| End-to-end | `playwright.config.ts` and `e2e/` tests using installed Chrome and a test-only database |
| CI | `.github/workflows/ci.yml` for a small supported-OS quick check; run the end-to-end suite locally |
| Docs | `docs/changes/mvp/plan.md` and `docs/STATUS.md`; leave `README.md`, course materials and mockups unchanged |

Use maintained libraries for tables, charts and drag-and-drop. Avoid adding generic frameworks, optional orchestration scripts or abstractions before the implementation needs them.

## Order of work

Each phase should finish with its focused tests passing and a short update in `docs/STATUS.md`.

### Phase 1: Local app and data foundation

1. Set up the npm workspace, Python 3.12/uv project and cross-platform `dev`, `seed` and `test` commands.
2. Set up FastAPI, SQLite with foreign keys, and SQLAlchemy Core tables for organizations, contacts, deals, activities and stage history.
3. Use a required expected close date and optional actual close date on Won deals.
4. Seed realistic sample data only for a new database; implement the explicit reset command.
5. Add isolated test-database fixtures and a fixed clock for reliable date tests.

**Proof:** app startup initializes and seeds a new database; restart preserves it; tests cannot alter the user's database; reset recreates sample data.

### Phase 2: Backend records and rules

1. Implement JSON API CRUD and validation for organizations, contacts, deals and activities.
2. Enforce contact/organization/deal relationships and the documented cascade-delete behavior, with delete previews.
3. Implement fixed pipeline stages, probability defaults/manual overrides, late-deal calculation and persisted card order.
4. Record stage changes once and provide contact/deal timelines and follow-up completion.
5. Implement dashboard aggregates, monthly revenue/deal counts, funnel totals and follow-up grouping.
6. Keep calendar dates as `YYYY-MM-DD`; persist timestamps as ISO 8601 instants and present them in local time.

**Proof:** pytest unit tests cover stage/probability, late dates, weighted values, funnel and follow-up rules; API/database tests cover CRUD, validation, cascades, timelines, ordering and dashboard calculations.

### Phase 3: Frontend and record workflows

1. Build the React/Vite shell and persistent left navigation, using the selected Sales Ledger visual hierarchy and Accountable brand.
2. Bundle fonts locally; use no CDN or runtime external service.
3. Add Organizations, Contacts and Deals tables with search, sorting, add/edit/delete; add the contact status filter.
4. Add record detail pages showing linked records and timelines.
5. Add validated forms, accessible error messages, confirmation dialogs and clear loading, empty and error states.
6. Keep save success and failure behavior consistent with the spec.

**Proof:** Vitest covers formatting, search/sort/filter, form validation, relationship errors, delete confirmations, keyboard access and error states.

### Phase 4: Activities, pipeline and dashboard

1. Add activity creation, editing and deletion to contact/deal details; show newest-first activity and stage-change timelines.
2. Build the six-column pipeline with deal cards, late states, per-column Add Deal, stage moves and within-column reorder.
3. Persist card positions; update weighted/open totals and recent activity immediately.
4. Build the dashboard in the selected visual direction: current-month summary, six-month revenue line chart and won-deal bar chart, pipeline/funnel visual, recent activity and follow-ups.
5. Ensure data changes appear without a page refresh.

**Proof:** Vitest covers timeline order, follow-up state, board movement/order/totals and dashboard calculations. Compare the rendered dashboard with the selected mockup.

### Phase 5: End-to-end verification

1. Add Playwright tests for the core salesperson workflow, record tables/details, pipeline, dashboard and persistence.
2. Verify all sections have sample records; verify restart, refresh and reset.
3. Block external network requests and verify the app and core flows still work.
4. Run the documented command checks on Windows, macOS and Linux; run the quick check on CI and the complete suite locally.
5. Complete a manual Chrome walkthrough of every section, action and keyboard-accessible dialog. Check the dashboard and common actions feel immediate on a typical laptop.
6. Document how to install prerequisites, run, test and reset in `docs/STATUS.md`.

**Proof:** `npm test` passes; Playwright reports no console errors and verifies the main journey; cross-platform command checks pass; the manual walkthrough confirms appearance and responsiveness.

## Risks

- **Deletion cascades:** deletions can remove many records. Preview affected records/counts and require explicit confirmation; test organization, contact and deal cascades.
- **Stage/probability coupling:** a real stage change applies its default probability, but same-stage updates must not overwrite manual values or create duplicate timeline entries.
- **Pipeline order:** exact drop positions must persist across refreshes and stage changes; normalize ordering in the same database transaction.
- **Offline requirement:** fonts and application assets must be local; block external requests in end-to-end testing.
- **Dates:** distinguish required expected close date from optional actual close date; use local calendar dates for late/follow-up rules and local display for timestamps.
- **Test isolation and cross-platform commands:** tests must not touch the user's data; avoid OS-specific shell syntax and verify the documented commands across supported operating systems.

## Proof

### Spec traceability

Every requirement ID in `docs/spec.md` is accounted for below. The phases refer to Order of work; test names are the planned suites or files.

| Requirement IDs | Phase(s) | Proof |
|---|---|---|
| SYS-01, SYS-07 | 3, 5 | Playwright navigation/landing; visual comparison with selected mockup |
| SYS-02 | 1, 5 | Cross-platform command check for `dev`, `seed` and `test` |
| SYS-03 | 1, 3, 5 | `offline.spec.ts`: external requests blocked; local assets and core workflow work |
| SYS-04 | 1, 5 | `app.spec.ts`: first seed, refresh/restart persistence, reset and test DB isolation |
| SYS-05 | 1, 5 | `test_seed.py`, `smoke.spec.ts`, `records.spec.ts`, `pipeline.spec.ts`: counts and sample coverage |
| SYS-06 | 3-5 | Chrome E2E and manual typical-laptop responsiveness check |
| ORG-01, ORG-02 | 2-3 | Organization API/form tests; `records.spec.ts` linked details |
| CON-01, CON-02, CON-03 | 2-3 | Contact API/form/filter tests; `tables.spec.ts`, `records.spec.ts` |
| DEAL-01, DEAL-02 | 2-3 | Deal API/form/date/relationship validation tests |
| DEAL-03, DEAL-04 | 2, 4 | Stage/probability unit/API tests; `pipeline.spec.ts` |
| DEAL-05, DEAL-06 | 2-4 | Late-deal unit/E2E checks; `records.spec.ts` deal details |
| ACT-01, ACT-02, ACT-03 | 2-4 | Activity API/form/timezone tests; `records.spec.ts` create/edit/delete |
| REL-01 | 2-3 | Invalid relationship API/form tests and failed-mutation E2E |
| DEL-01, DEL-02, DEL-03, DEL-04 | 2-3 | Delete preview/API/UI tests and cascade E2E |
| TIME-01, TIME-02, TIME-03, TIME-04 | 2, 4 | Timeline/follow-up unit/API tests; `records.spec.ts`, `dashboard.spec.ts` |
| UI-01, UI-02 | 3 | `tables.spec.ts`; Vitest search/sort/filter tests |
| UI-03, UI-04, UI-05, UI-06, UI-07 | 3, 5 | Vitest form/state/accessibility tests; Playwright and keyboard walkthrough |
| DASH-01, DASH-02, DASH-03, DASH-04, DASH-06 | 2, 4 | Dashboard unit/API tests for totals, dates, funnel and six-month periods |
| DASH-05 | 4-5 | Chart/component tests; `dashboard.spec.ts`; visual comparison |
| PIPE-01, PIPE-02, PIPE-03, PIPE-04 | 2, 4 | Pipeline rules/component tests; `pipeline.spec.ts` stage, add, reorder and totals |
| BRAND-01, BRAND-02, BRAND-03 | 3-5 | Token/contrast/component tests and manual visual check |
| ARCH-01, ARCH-02 | 1-3 | Dependency/configuration and API response/validation tests |
| DONE-01, DONE-02 | 5 | `npm test`; completed Chrome walkthrough with no console errors |

### Test coverage

**Backend (`pytest`):** schema validation and relationships; cascade deletion; stage defaults and manual probability behavior; late deals; expected/actual close dates; timeline uniqueness and ordering; follow-up grouping; pipeline order and open/weighted totals; dashboard month buckets and non-duplicating funnel totals; seed/reset.

**Frontend (`Vitest`):** money/date formatting; table search/sort/filter; organization/contact/deal/activity form validation; delete previews and dialogs; API errors leave data unchanged; accessible keyboard behavior; activity timeline/follow-up states; pipeline moves/order/totals; dashboard values and chart inputs; loading, empty and error states.

**End to end (`Playwright` with Chrome):**

- `smoke.spec.ts`: starts at the dashboard with sample data.
- `tables.spec.ts`: CRUD, search, sorting and contact status filter.
- `records.spec.ts`: linked details, timelines, activity actions and cascade deletion.
- `pipeline.spec.ts`: stage change, probability, card ordering after refresh, stage-specific Add Deal, late states and updated totals.
- `dashboard.spec.ts`: current-month figures, six chart buckets, funnel values, recent activity and follow-up completion.
- `offline.spec.ts`: app and core workflows continue with external requests blocked.
- `app.spec.ts`: persistence, reset, failed saves, console errors and primary journey.
