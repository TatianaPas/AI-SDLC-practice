# Plan: Sign-in, search and user menu

## Files that change

### Part 1: Sign-in and database foundation

Backend:
- `backend/app/database.py` - switch the configured database from SQLite to `DATABASE_URL`, keep SQLite test support, add SQLAlchemy Core user-attribution columns and startup migration support.
- `backend/app/auth.py` - validate Supabase access tokens on every request, derive the user from token claims and expose a FastAPI dependency for authenticated routes.
- `backend/app/main.py` - apply authentication to all API routes, health and readiness endpoints; attach and return added-by/last-changed-by user data on CRUD mutations; serve the built frontend in deployment.
- `backend/app/seed.py` - seed sample attribution values for local and test databases and keep reset behavior local-only.
- `backend/app/migrations.py` - add the startup migration entry point for Postgres and SQLite.
- `backend/tests/conftest.py` - provide a deterministic authenticated test fixture and isolated SQLite database.
- `backend/tests/test_auth.py` - cover missing and invalid tokens, token-derived identity and every protected route.
- `backend/tests/test_attribution.py` - cover create/update attribution, seed attribution and user attribution returned in record/activity data.
- `backend/tests/test_database.py` - cover database configuration and startup migration behavior.

Frontend:
- `frontend/src/auth.tsx` - add Supabase email/password sign-in state, token/session management and sign-out using only the publishable key.
- `frontend/src/api.ts` - attach the current access token to API requests and handle signed-out or expired sessions.
- `frontend/src/App.tsx` - wrap every route in the authentication gate, remove the old standalone theme toggle, add a top-bar mount for global search and the initials menu, and show added-by attribution on record and activity views.
- `frontend/src/GlobalSearch.tsx` - reserve the top-bar search mount as a future implementation seam for the search part.
- `frontend/src/UserMenu.tsx` - reserve the initials-menu mount as a future implementation seam for the menu part.
- `frontend/src/types.ts` - add authenticated-user and attribution response types.
- `frontend/src/styles.css` - update the shell and top-bar layout for signed-out and authenticated states.
- `frontend/src/auth.test.tsx` - test sign-in, sign-out and signed-out route protection.
- `frontend/src/App.test.tsx` - update existing app mocks for authenticated requests and added-by rendering.
- `frontend/src/test.setup.ts` - add authentication and test-mode defaults for Vitest.
- `e2e/smoke.spec.ts` - replace unauthenticated startup assumptions with the deterministic signed-in test fixture.
- `playwright.config.ts` - run isolated E2E API/frontend servers on dedicated ports with test-only auth and database environment variables, without reusing local development servers or real Supabase settings.

Configuration and deployment:
- `pyproject.toml` and `uv.lock` - add only the backend libraries justified by Supabase JWT validation and Postgres support.
- `frontend/package.json` - add the Supabase browser package only if the browser auth implementation needs it.
- `.env.example` - document `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` without secrets.
- `render.yaml` - describe one FastAPI web service that builds the frontend, runs migrations and starts the app.
- `scripts/start-api-dev.mjs` - support local test auth and production database configuration without changing the local test setup.
- `vite.config.ts` - preserve the same-origin API proxy and test auth behavior.

Documentation:
- `docs/specs/authentication.md` - keep authentication, attribution and user-menu requirements synchronized with the implementation.
- `docs/specs/architecture.md` - keep Supabase/Postgres, migration, deployment and protected-route architecture current.
- `docs/specs/testing.md` - keep test isolation and authentication proof requirements current.
- `docs/specs/ui.md` - keep global-search placement and user-menu/theme behavior current.
- `docs/STATUS.md` - record completed sign-in/database work.

### Part 2: Global search

Backend:
- `backend/app/search.py` - add an authenticated combined search endpoint for organization, contact and deal names with partial, case-insensitive matching.
- `backend/tests/test_search.py` - prove mixed-case partial matching and identical SQLite behavior for all three record types.

Frontend:
- `frontend/src/GlobalSearch.tsx` - replace the foundation search mount with one top-bar field, combined navigable results and loading/empty/error states.
- `frontend/src/global-search.css` - style global-search results independently of existing theme and menu styles.
- `frontend/src/global-search.test.tsx` - cover mixed-case matching, navigable results and result states.

End to end:
- `e2e/global-search.spec.ts` - sign in through the test fixture and search organizations, contacts and deals without Supabase or a real password.

### Part 3: Initials menu and theme

Frontend:
- `frontend/src/UserMenu.tsx` - replace the foundation menu mount with a control showing the signed-in user's initials, Light/Dark/System choices and Sign out.
- `frontend/src/theme.ts` - implement shared light/dark/system theme resolution and remembered choice storage.
- `frontend/src/user-menu.css` - style the menu and consistent theme controls.
- `frontend/src/user-menu.test.tsx` - cover initials, menu opening, sign-out, default light, remembered choice and System device behavior.

End to end:
- `e2e/user-menu.spec.ts` - prove sign-out, menu theme choices, reload persistence and System behavior in Chrome.
- `e2e/theme-screenshots.spec.ts` - capture dashboard and pipeline light/dark evidence in the existing ignored or documented test location rather than changing the existing smoke suite.

## Order of work

### Phase 1: Sign-in and database foundation

1. Add environment configuration and database startup migration support in `database.py`, `migrations.py`, `seed.py` and the deployment files.
2. Add user tables or attribution columns using SQLAlchemy Core, with cross-dialect user ids and display fields. Keep tests on SQLite and production on `DATABASE_URL`.
3. Add Supabase token validation and a FastAPI authenticated dependency. Require authentication on every route, including health/readiness, and derive user identity only from validated claims.
4. Update every mutating operation in `main.py` to set added-by on create and both added-by/last-changed-by on update; return attribution on records and activities but never add it to request models.
5. Add browser Supabase email/password sign-in and a test-only fixture that creates a deterministic signed-in session without secrets or network access.
6. Protect `App.tsx`, attach access tokens in `api.ts`, show the sign-in screen when signed out and remove the existing standalone theme toggle.
7. Add record/activity added-by rendering and the top-bar mounts for search and the user menu.
8. Add isolated backend/frontend auth and attribution tests. Stop and run `npm run check:quick` before starting search or menu work.

### Phase 2: Global search

1. Add `search.py` and its authenticated endpoint, using SQLAlchemy `ilike` or one shared expression that behaves identically for SQLite and Postgres.
2. Search organization, contact and deal names by partial case-insensitive text and return stable record type, id and name fields.
3. Implement `GlobalSearch.tsx` in the foundation top-bar mount with keyboard-accessible, navigable combined results.
4. Add Vitest coverage in a dedicated search test file and a Playwright journey in a dedicated search spec.
5. Run the search-focused unit tests and end-to-end spec, then `npm run check:quick`.

### Phase 3: Initials menu and theme

1. Implement `theme.ts` and shared resolved-theme behavior: light default, persisted choice, and `prefers-color-scheme` for System.
2. Replace the foundation menu mount with `UserMenu.tsx`, showing user initials and offering Light, Dark, System and Sign out.
3. Move the existing dark-mode toggle out of individual page headers and ensure dialogs, charts and status surfaces use existing shared theme tokens.
4. Add dedicated menu/theme unit tests and Playwright sign-out/theme/screenshot specs.
5. Run `npm run check`; this includes formatting, linting, complexity, types, secret scanning, backend/frontend unit suites and Playwright end to end.

## Risks and Proof

### Risks

- **Supabase verification drift:** Access-token signing, issuer/audience and JWKS behavior can differ between environments. Mitigate by using the backend framework's standard HTTP/JWT support, verifying issuer/audience and caching no secrets, and testing only deterministic test tokens in unit/E2E suites.
- **SQLite/Postgres differences:** `ILIKE` and migration behavior may differ. Mitigate by using a shared SQLAlchemy expression and cross-database migration checks for every added column.
- **Secret or network leakage:** CI could accidentally require `.env` or call Supabase. Mitigate with test-mode auth, SQLite fixtures and Playwright request mocks; the test setup must pass with settings absent or present.
- **Every route accidentally left public:** health/readiness and reset routes are easy to miss. Mitigate with a FastAPI dependency at the app/router level and test a route inventory rather than only CRUD routes.
- **Attribution spoofing:** A client must never supply user identity. Mitigate by accepting no attribution fields in Pydantic inputs and overwriting all attribution server-side from validated claims.
- **Theme inconsistency:** Moving to a menu could leave old page toggles or component-specific colors behind. Mitigate by removing the old toggle in the foundation and retaining shared CSS theme tokens in all existing components.
- **Unit suite slowdown:** Supabase libraries or database setup could push suites over one second. Mitigate with fixtures that reuse/reset isolated databases and never initialize or call external services.
- **Render startup failure:** Migrations or static serving can run before a build is complete. Mitigate with startup migration support, a real production build command in `render.yaml` and a single-origin FastAPI/static serving path.
- **Shared-file collisions:** Parallel work can overlap in `App.tsx`, `main.py`, test fixtures and styles. Mitigate with the three isolated parts above: foundation owns shared shell/backend/test wiring, search creates only search modules/spec, and menu/theme creates only dedicated menu/theme modules/spec.

### Proof

#### Backend unit tests

- `backend/tests/test_auth.py` - missing and invalid Supabase tokens return refusal on health, readiness and CRUD routes; valid test tokens derive identity.
- `backend/tests/test_attribution.py` - create and update operations set added-by and last-changed-by without accepting client attribution fields; all record/activity detail responses expose only UI-required added-by.
- `backend/tests/test_database.py` - startup migrations, database URL selection and isolated SQLite test databases work.
- `backend/tests/test_search.py` - organization, contact and deal searches find partial names in mixed case and do not expose unauthenticated results.
- Existing backend suites - preserve CRUD, validation, cascade, pipeline, dashboard and seed behavior.

#### Frontend unit tests

- `frontend/src/auth.test.tsx` - signed-out screens and sign-out work; signed-in routing loads normally.
- `frontend/src/global-search.test.tsx` - mixed-case partial search, combined navigable results and loading/empty/error states.
- `frontend/src/user-menu.test.tsx` - initials, Light/Dark/System choices, remembered preference, device-following System behavior and sign-out.
- `frontend/src/App.test.tsx` - existing pages/details/timelines preserve behavior and render added-by attribution.
- Existing frontend suites - preserve form validation, theme tokens, sorting/filtering, pipeline and dashboard behavior.

#### End-to-end tests

- `e2e/smoke.spec.ts` - replace direct unauthenticated startup assumptions with the deterministic test fixture and keep the primary signed-in sample-data journey.
- `e2e/global-search.spec.ts` - find one organization, contact and deal by partial mixed-case names and navigate to the matching record.
- `e2e/user-menu.spec.ts` - sign out to the sign-in screen, select all theme modes, reload to prove remembered choice and verify System follows the browser setting.
- `e2e/theme-screenshots.spec.ts` - capture dashboard and pipeline in light and dark modes and confirm no browser console errors.
- Attribution journey - create or edit a record and activity while signed in, then verify added-by appears in the relevant UI and last-changed-by never appears.
- Full Playwright journey - refresh/restart retains changes, reset remains local-only, and `npm run check` passes with or without Supabase settings while making no network calls.
