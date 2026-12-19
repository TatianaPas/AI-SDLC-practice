- Brand guidelines are available as the `brand` project skill for UI work.
- The MVP intent is complete, with clarified scope, primary user, future multi-device direction, browser/performance targets, sample-data scale, and success journey.
- The MVP specification is complete in `docs/spec.md`, including requirements, data models, interactions, dashboard rules, visual design and acceptance tests.
- Resolved MVP concerns: full offline operation, cascade deletion for linked records, local-timezone date handling, and required close dates for every deal.
- Three dashboard mockups are available in `docs/mockups/`: the command-deck, sales-ledger and pipeline-focus concepts, each with a PNG screenshot beside its HTML. Their navigation buttons switch to organizations, contacts, deals and pipeline views, and their Add Deal actions open a deal form.
- Mockup 2, Sales Ledger, is the selected dashboard design and is recorded in `docs/spec.md`.
- A streamlined four-section implementation plan is recorded in `docs/plan.md`, with essential phases, focused tests and a concise traceability matrix.
- The MVP specification's 54 requirement IDs are all mapped to implementation phases and proof in `docs/plan.md`.

## Phase 1: Local app and data foundation

- Added an npm workspace for React/Vite and cross-platform npm scripts.
- Added Python 3.12/uv configuration and FastAPI startup.
- Added SQLite initialization, SQLAlchemy Core tables, isolated test database fixtures and a fixed-clock environment option.
- Added realistic seed data and `npm run seed` reset behavior.
- Phase proof:
  - `uv run pytest backend/tests -q`
  - `npm run build -w frontend`
  - `npm run test -w frontend`

## Phase 2: Backend records and rules

- Implemented organization, contact, deal and activity JSON CRUD, relationship validation, delete previews and cascades.
- Implemented fixed stages, probability defaults, stage-change history, pipeline ordering and late-deal behavior.
- Implemented dashboard totals, six-month chart buckets, funnel totals, recent activity and follow-ups.
- Backend focused tests pass for stage/probability rules, relationship validation, cascades, pipeline moves and dashboard calculations.

## Phase 3: Frontend and record workflows

- Built the React/Vite shell with persistent navigation and the selected Sales Ledger visual direction.
- Bundled Instrument Sans, Instrument Serif and JetBrains Mono locally.
- Added Organizations, Contacts and Deals tables, search, sorting, status filtering, record forms and detail pages.
- Added accessible modals, inline save errors, delete confirmations and loading/error/empty states.

## Phase 4: Activities, pipeline and dashboard

- Added activity logging and detail timelines.
- Added a six-column drag-and-drop pipeline with staged Add Deal actions and persisted positions.
- Added dashboard hero figures, local monthly charts, funnel and follow-up panels.

## Phase 5: End-to-end verification

- Added Playwright configuration and a landing-page smoke journey.
- Use `npm test` for the complete backend, frontend and Playwright suite.
- Verified `npm test`: 9 backend tests, 3 frontend tests and 1 end-to-end test pass. The command chains all suites with `&&`, so failures stop the run and propagate a non-zero exit code.
- Expanded backend API coverage for activity relationship validation and CRUD, plus dashboard revenue, pipeline and follow-up aggregation. Activity updates now validate referenced records just like activity creation.
- Compared the dashboard with the selected Sales Ledger mockup in Chrome. Hid crowded chart-axis labels, separated revenue and deal-count scales, matched the horizontal-only trend grid, and added the monthly date range.
- Updated `npm run dev` to reuse a healthy API already on port 8000 or start it through the project-managed `uv` Python environment.

## Run and reset

- Install: `npm install`, `uv sync --group dev`
- Run locally: `npm run dev`
- Open: `http://127.0.0.1:5173`
- Reset sample data: `npm run seed`