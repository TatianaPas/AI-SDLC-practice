- Brand guidelines are available as the `brand` project skill for UI work.
- Updated the product specification baseline for the multi-user change: Supabase Auth and Postgres, signed-in team access, record/activity attribution, global search, the initials menu and Render deployment.
- Split the product specification into a short [docs/spec.md](./spec.md) summary and indexed area files under [docs/specs/](./specs/).
- Documentation is organized so `docs/spec.md` summarizes and indexes the product baseline, while `docs/specs/` holds the detailed area specifications and each change has its intent and plan under `docs/changes/<branch name>/`.
- The MVP intent was recorded as `docs/changes/mvp/intent.md`, with clarified scope, primary user, future multi-device direction, browser/performance targets, sample-data scale, and success journey.
- The MVP specification is complete across `docs/spec.md` and `docs/specs/`, including requirements, data models, interactions, dashboard rules, visual design and acceptance tests.
- Updated `docs/spec.md` with the dark-mode product baseline, including theme behavior, WCAG AA text contrast, shared color tokens and acceptance evidence; implementation remains to be completed.
- Dark mode implementation completed with shared light/dark theme tokens, persisted mode selection and a sun/moon toggle on Dashboard, record tables, detail pages and Pipeline.
- Resolved MVP concerns: full offline operation, cascade deletion for linked records, local-timezone date handling, and required close dates for every deal.
- Three dashboard mockups are available in `docs/mockups/`: the command-deck, sales-ledger and pipeline-focus concepts, each with a PNG screenshot beside its HTML. Their navigation buttons switch to organizations, contacts, deals and pipeline views, and their Add Deal actions open a deal form.
- Mockup 2, Sales Ledger, is the selected dashboard design and is recorded in `docs/spec.md` and `docs/specs/dashboard.md`.
- A streamlined four-section implementation plan is recorded in `docs/changes/mvp/plan.md`, with essential phases, focused tests and a concise traceability matrix.
- The MVP specification's 54 requirement IDs are all mapped to implementation phases and proof in `docs/changes/mvp/plan.md`.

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
- Verified `npm test`: 12 backend tests, 3 frontend tests and 1 end-to-end test pass. The command chains all suites with `&&`, so failures stop the run and propagate a non-zero exit code.
- Expanded backend API coverage for activity relationship validation and CRUD, plus dashboard revenue, pipeline and follow-up aggregation. Activity updates now validate referenced records just like activity creation.
- Compared the dashboard with the selected Sales Ledger mockup in Chrome. Hid crowded chart-axis labels, separated revenue and deal-count scales, matched the horizontal-only trend grid, and added the monthly date range.
- Updated `npm run dev` to reuse a healthy API already on port 8000 or start it through the project-managed `uv` Python environment.

## Branch review findings recorded

- Pipeline card dragging did not support exact drop positions.
- Contact details could include organization deals that were not linked to the contact.
- Contact timelines did not include deal stage changes.
- Activity edit, delete and follow-up Done actions were missing from the frontend.
- Activity timestamp serialization could lose timezone context.
- Organization website and contact email validation was incomplete.
- The API had an overly broad CORS policy.

## Branch review fixes

- Added pipeline card drop targets that derive before/after ordering from the vertical drop location and persist positions within or across columns.
- Restricted contact detail links to deals whose main contact is the viewed contact.
- Added linked-deal stage changes to contact timelines.
- Added activity edit/delete controls and dashboard follow-up Done actions.
- Normalized API activity timestamps to ISO 8601 UTC instants and require timezone context on input.
- Added organization website and contact email validation.
- Removed the API CORS middleware because the frontend and API are served through the local same-origin development proxy.

## Latest branch review fixes

- Added sortable Contacts table headings.
- Added modal initial focus, Escape handling and keyboard focus trapping/restoration.
- Added local date and datetime-local formatting helpers for calendar fields and activity timestamps.
- Classified dashboard follow-ups using the local calendar date rather than UTC.
- Calculated pipeline insertion positions after removing the dragged card, using its midpoint relative to the drop target.
- Added deterministic Playwright regressions for a UTC/local-date boundary and below-target pipeline reordering, restoring pipeline data after the test.
- Preserved original stage probability when switching back to the deal’s original stage.
- Rejected contact organization moves that would conflict with linked deal organizations.
- Normalized offset-aware activity timestamps to UTC before SQLite persistence and added completed seeded activity coverage.

## Harness checks

- Fixed Prettier formatting in the ten frontend and root configuration files reported by `npm run check:quick`; the full quick-check pipeline passes.
- Added `npm run check` for full formatting, linting, complexity, type, secret, unit and end-to-end validation.
- Added `npm run check:quick` for the same validation without Playwright.
- Added `npm run format` for frontend and backend formatting.
- Configured Prettier format/check scripts to accept existing line endings across platforms; `npm run check:quick` passes all format, lint, Ruff, type, secret-scan, and unit checks.
- Scoped backend authentication to API paths so the frontend can display its signed-out screen; API routes remain protected.
- Backend and frontend unit suites enforce at least 80% coverage.
- Added a Lefthook pre-commit pipeline that formats staged files and runs lint, types and gitleaks without tests.
- Added Copilot workspace hooks to run `npm run check:quick` at turn stop with a one-block limit, and deny tool access to `.env`.
- Added GitHub Actions CI on every branch push: gitleaks scans the full repository history first, then Node and uv are installed before `npm run check:quick`; Playwright end-to-end tests and their report upload are omitted from CI.
- Added a Deploy-time harness improvement step in [docs/IMPROVE.md](./IMPROVE.md), after review fixes and before merging.
- Isolated Playwright's signed-in test servers on dedicated ports so pre-existing local development servers cannot bypass the test-only auth environment.

## Project agents

- Added the read-only branch reviewer agent, which follows `docs/REVIEW.md` and reports Important findings and up to five nits.
- Added the Playwright MCP UI checker agent, which checks every main page and a detail page for each record type in light and dark modes against `docs/spec.md`, the touched `docs/specs/` area files and the brand skill. Its screenshots are saved only in the git-ignored `.playwright-mcp/` directory.
- Added agent-scoped pre-tool hooks: the reviewer can run only allowlisted read-only Git commands, and the UI checker can save screenshots only as PNG files under `.playwright-mcp/`. Browser interactions still follow the UI agent's non-mutating instructions.
- Both agents are configured to run with Claude Sonnet 4.5. Neither agent is authorized to change application code.

## Multi-user foundation

- Added Supabase email/password sign-in and test-only deterministic authentication.
- Added Postgres/DATABASE_URL support, SQLite test isolation and startup migrations.
- Added server-derived added-by and last-changed-by attribution for records and activities.
- Added combined organization/contact/deal global search.
- Added initials user menu with remembered Light, Dark and System themes and sign-out.
- Added Render startup/static-serving configuration and deployment environment documentation.

## Run and reset

- Install: `npm install`, `uv sync --group dev`
- Run locally: `npm run dev`
- Open: `http://127.0.0.1:5173`
- Reset sample data: `npm run seed`
