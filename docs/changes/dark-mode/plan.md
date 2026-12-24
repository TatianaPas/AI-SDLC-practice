# Dark Mode Plan

## Files that change

- `frontend/src/App.tsx`
  - Add theme state and a labeled sun/moon toggle to the shared page-header area on Dashboard, list, detail and Pipeline views.
  - Apply the selected mode to the document root and remember the selection in browser storage.
  - Replace chart-only literals that affect theme rendering with shared theme tokens or theme-aware chart values.
- `frontend/src/styles.css`
  - Extend `:root` shared tokens into a complete light/dark token set for page, panel, sidebar, text, divider, control, status, error and chart surfaces.
  - Apply dark-mode tokens across every existing component state, including navigation, tables, forms, dialogs, detail pages, dashboard, follow-ups, pipeline cards and charts.
  - Preserve the existing light-mode values and appearance except for the toggle.
- `frontend/src/App.test.tsx`
  - Add focused frontend unit coverage for light default, toggling, document/root mode, local-storage preference, repeated application across route rendering and follow-ups due today.
- `frontend/src/utils.ts` and `frontend/src/utils.test.ts`
  - Add and test local-calendar date formatting and pipeline drop-position calculations.
- `e2e/smoke.spec.ts`
  - Extend real-browser coverage with theme switching, reload persistence, console-error checks, a local-timezone follow-up boundary and exact same-column pipeline reordering.
- `docs/changes/dark-mode/`
  - Add dashboard and pipeline screenshots in both modes after implementation and visual verification.
- `docs/STATUS.md`
  - Update implementation status only after the change passes review and validation.

No backend or API files or new dependencies are expected; this change is frontend-only.

## Order of work

### Phase 1: Establish shared theme tokens

- Add named light and dark tokens in `frontend/src/styles.css` for existing brand colors and all required component surfaces and text roles.
- Replace component-specific color literals for theme-sensitive surfaces, text, dividers, controls and status states with the shared tokens.
- Keep all existing light token values and layout rules unchanged apart from the toggle.
- Reconcile chart grid, line and bar colors with theme-aware token values.

### Phase 2: Implement persistent mode switching

- Initialize the mode from the remembered browser preference, using light as the default.
- Do not read or follow `prefers-color-scheme`.
- Apply the selected mode to the document root through a stable mode attribute or theme class.
- Add the sun/moon icon control with an accessible label at the top-right of each existing page and detail header.
- Keep the control and layout consistent across Dashboard, Organizations, Contacts, Deals, Pipeline and detail routes.

### Phase 3: Adapt all shared UI states

- Apply dark tokens to panels, navigation, tables, inputs, buttons, dialogs, timelines, empty/loading/error states and pipeline drag states.
- Verify dark-mode text against the rendered surface using WCAG AA targets: 4.5:1 for normal text and 3:1 for large text.
- Keep late, overdue, upcoming, success and other status meanings visible with high-contrast token pairs.
- Verify that chart tooltips and common overlays follow the selected mode.

### Phase 4: Add unit and end-to-end proof

- Add frontend unit tests for the default, toggle behavior and remembered preference.
- Add unit coverage for follow-ups due today and pipeline positions before/after a target after removing the dragged card.
- Add Playwright tests for theme persistence, a deterministic timezone boundary and a below-target drop that verifies persisted order and restores the test data.
- Run the focused frontend and end-to-end tests while the implementation is being completed.

### Phase 5: Capture visual evidence

- Start the app in modern desktop Chrome and inspect every section in both modes.
- Capture the dashboard and pipeline in both modes as PNG files under `docs/changes/dark-mode/`.
- Review dialogs, forms, tables, detail pages, charts, status states and the pipeline drag/drop surfaces for consistency.

### Phase 6: Final validation and status

- Run `npm run check:quick`, then `npm run check`.
- Address review findings and rerun the smallest focused proof before the full check.
- Update `docs/STATUS.md` after validation with the implemented behavior and proof commands.

## Risks and Proof

### Risks

- Scattered hard-coded CSS and Recharts values could leave a surface or chart in the light palette.
- Browser storage may contain an invalid or stale value, or tests may not isolate storage between cases.
- A light-mode refactor could subtly change the selected mockup appearance.
- Darkened brand accents could become low contrast for normal text or small status labels.
- Opening a dialog or tooltip can expose theme values outside the main page component or chart container.
- Screenshot and E2E timing may capture loading states or stale data unless waits use visible UI state.

### Proof

#### Unit tests

- Add Vitest coverage in `frontend/src/App.test.tsx` for:
  - light mode is the default when no preference exists;
  - clicking the labeled toggle applies dark mode to the document/root;
  - clicking again restores light mode;
  - the chosen mode is written to browser storage;
  - a remounted app initializes from the stored preference;
  - the toggle is available through list, detail and Pipeline route renders.
- Run `npm run test:frontend`.
- Run `npm run check:quick` for frontend formatting, lint, types, secrets and backend/frontend unit coverage.

#### End-to-end test

- Add Playwright coverage in `e2e/smoke.spec.ts` for:
  - the app starts in light mode when no preference is stored;
  - the labeled sun/moon control switches to dark mode;
  - the selected mode is applied consistently in the dashboard and remains applied after reload;
  - navigating to the Pipeline page retains the selected mode and exposes the same toggle;
  - switching back to light mode is reflected and persisted;
  - no console errors occur during the theme and reload journey;
  - a follow-up due today remains upcoming in a timezone whose local date differs from UTC;
  - dropping a card below another card updates and persists its within-column position.
- Capture dashboard and pipeline screenshots in both modes under `docs/changes/dark-mode/`.
- Run `npm run test:e2e`.
- Run `npm run check` as the final proof, including the full unit and Playwright suites.
