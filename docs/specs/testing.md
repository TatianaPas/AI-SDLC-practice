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

### Frontend

- Search and sorting
- Contact status filtering
- Form validation and relationship constraints
- Delete confirmations
- Activity and follow-up interactions
- Pipeline drag between columns and within one column
- Immediate dashboard updates
- Theme toggle, default light mode, remembered preference and consistent dark-mode rendering
- Brand, empty, loading and error states

### End to end

- Start, sample data and dashboard
- Add, search, sort, edit and delete each record type
- Refresh and restart retain changes
- Add a deal on the pipeline board and move it between stages
- Reorder a card in its own column and verify its position after refresh
- Log and complete a follow-up
- Verify timeline entries and dashboard updates
- Switch between light and dark mode, reload to verify the choice is remembered, and capture dashboard and pipeline screenshots in both modes under `docs/changes/dark-mode/`
- Reset sample data
- Run the primary journey in modern Chrome with no console errors

## Definition of done

The app meets this specification, passes the unit and end-to-end tests, starts with one documented command, persists changes, resets with one command and has been used end to end in modern Chrome.

### Requirement IDs

- **DONE-01**: Pass backend pytest, frontend Vitest and Playwright Test with installed Chrome; tests use a separate database.
- **DONE-02**: Complete a real-browser walkthrough of every section and action, verify the visual design and primary user journey, and have no browser console errors.
- **DONE-03**: An end-to-end test verifies the theme toggle and persistence after reload. Save dashboard and pipeline screenshots in both modes under `docs/changes/dark-mode/`.
