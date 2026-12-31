# Testing and Completion

## Acceptance tests

### Backend

- CRUD and validation for all records
- Organizations, contacts and deals cascade or unlink according to documented deletion behavior
- Stage changes apply probability defaults correctly
- Manual probabilities survive non-stage edits and are retained through same-stage moves
- Timeline entries are created for stage changes
- Card ordering persists and normalizes positions
- Dashboard aggregates match persisted data
- Follow-up state is reflected correctly
- Seed and reset behavior
- Authentication rejects missing or invalid tokens on every route
- Token-derived user identity creates added-by and last-changed-by attribution
- Case-insensitive global search returns organizations, contacts and deals
- Unit suites keep their complete backend or frontend run under one second on the development computer

### Frontend

- Search and sorting
- Contact status filtering
- Form validation and relationship constraints
- Delete confirmations
- Activity and follow-up interactions
- Pipeline drag between columns and within one column
- Immediate dashboard updates
- Theme menu, default light mode, remembered preference, System behavior and consistent dark-mode rendering
- Brand, empty, loading and error states
- Sign-in and sign-out
- User menu theme choices, remembered preference and System behavior
- Global search across record types

### End to end

- Start, sample data and dashboard
- Add, search, sort, edit and delete each record type
- Refresh and restart retain changes
- Add a deal on the pipeline board and move it between stages
- Reorder a card in its own column and verify its position after refresh
- Log and complete a follow-up
- Verify timeline entries and dashboard updates
- Switch between light and dark mode, reload to verify the choice is remembered, and capture dashboard and pipeline screenshots in both modes under `docs/changes/dark-mode/`
- Sign in with a test fixture; do not use or require a real password or Supabase secrets
- Verify signed-out routes and pages require authentication
- Search for organizations, contacts and deals in mixed letter case
- Verify record and activity attribution
- Reset sample data
- Run the primary journey in modern Chrome with no console errors
- Confirm `npm run check` passes with Supabase settings absent and present in `.env`, but never makes a network request
- Keep CI independent of Supabase secrets and real passwords

## Definition of done

The app meets this specification, passes the unit and end-to-end tests, starts with one documented command, persists changes, resets with one command and has been used end to end in modern Chrome.

### Requirement IDs

- **DONE-01**: Pass backend pytest, frontend Vitest and Playwright Test with installed Chrome; unit and end-to-end tests use separate databases and never require Supabase or internet access.
- **DONE-02**: Complete a real-browser walkthrough of every section and action, verify the visual design and primary user journey, and have no browser console errors.
- **DONE-03**: End-to-end tests verify sign-in, sign-out, global search, user-attribution display and theme persistence after reload. Save dashboard and pipeline screenshots in each tested mode under `docs/changes/dark-mode/`.
