# Accountable Product Specification

This document describes the Accountable product baseline for implementation and review. It supersedes historical change documents for decisions about current behavior.

## Problem

A small business keeps track of customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies it deals with, who its contacts are, what's in the sales pipeline, what happened last with a customer or what needs doing next.

## Requirement IDs

These IDs identify the normative requirements in this document. Historical change plans may explain how individual requirements were implemented, but this specification is the current authority for product behavior.

### Product and runtime

- **SYS-01**: Build a single-user sales CRM for one salesperson, with Dashboard, Organizations, Contacts, Deals and Pipeline sections; Dashboard is the landing page.
- **SYS-02**: Run locally with `npm run dev`, which starts the frontend and backend together on Windows, macOS and Linux.
- **SYS-03**: Work fully offline after installation: serve all application assets locally and make no runtime requests to external services.
- **SYS-04**: Persist all changes in local SQLite across browser refreshes and application restarts. Seed sample data only for a new database; `npm run seed` resets it.
- **SYS-05**: Provide realistic sample data with 5-10 organizations, 10-20 contacts and approximately 20 deals, covering every stage/status and upcoming, overdue and completed activities.
- **SYS-06**: Support modern desktop Chrome in light and dark modes. Dashboard and common actions feel immediate on a typical laptop or desktop.
- **SYS-07**: Use the selected Sales Ledger mockup as the dashboard's visual foundation and follow the brand requirements below.

### Records and validation

- **ORG-01**: Organizations have a required 1-120 character name and optional valid absolute website URL, industry (up to 80 characters) and notes.
- **ORG-02**: An organization has many contacts and many deals; its detail page shows its linked contacts and deals.
- **CON-01**: Contacts have a required 1-120 character name, optional valid email, phone (up to 40 characters), job title (up to 120 characters), optional organization and required Lead, Qualified or Customer status.
- **CON-02**: Leads are contacts with Lead status; the Contacts table can filter by status and each contact page shows its organization and timeline.
- **CON-03**: A contact detail page shows its linked deals.
- **DEAL-01**: Deals have a required 1-120 character name, organization, stage, whole-dollar USD value of zero or greater, probability from 0 to 100 and required expected close date. Actual close date is optional and is entered when a Won deal's actual date differs from its expected date.
- **DEAL-02**: A deal's optional main contact must belong to its selected organization.
- **DEAL-03**: Fixed stages and default probabilities are New 10%, Qualified 25%, Proposal 50%, Negotiation 75%, Won 100% and Lost 0%.
- **DEAL-04**: A real stage change sets the new stage's default probability; a manually set probability remains until the next real stage change. A same-stage update does not count as a stage change.
- **DEAL-05**: A deal is late only when it is open and its expected close date is before the computer's local date; show late state in the Deals table and pipeline card.
- **DEAL-06**: A deal detail page shows its organization, main contact, deal details and timeline.
- **ACT-01**: An activity has Note, Call or Email type, a 1-5000 character description, happened-at timestamp, optional follow-up date and Done state defaulting to false.
- **ACT-02**: Each activity relates to exactly one contact or one deal, and can be created, edited and deleted from its record context.
- **ACT-03**: Persist activity timestamps as ISO 8601 instants; display and enter them in the computer's local timezone. Deal close dates and follow-up dates are calendar dates.

### Relationships, timelines and deletion

- **REL-01**: Reject invalid organization/contact relationships and invalid record references without changing data.
- **DEL-01**: Every delete action requires confirmation and explains/counts linked records affected before deletion.
- **DEL-02**: Deleting an organization cascades to its contacts, deals and their activities.
- **DEL-03**: Deleting a contact cascades to deals listing it as main contact and to activities linked to it.
- **DEL-04**: Deleting a deal cascades to activities linked to it.
- **TIME-01**: Every actual deal stage change creates exactly one timeline entry; no entry is created when the stage is unchanged.
- **TIME-02**: Contact and deal timelines show activities newest first and include stage-change entries.
- **TIME-03**: Dashboard recent activity combines manually logged activities and stage-change entries newest first.
- **TIME-04**: Follow-ups remain visible on the dashboard while undone; a follow-up is overdue before today and upcoming today or later. Marking done removes it from the unfinished list without deleting the activity.

### Tables and forms

- **UI-01**: Organizations, Contacts and Deals tables provide search, sortable headings, add, edit and delete actions.
- **UI-02**: Contacts can be filtered by status; Deals can be sorted by close date, value, stage and name.
- **UI-03**: Forms have clear labels, visibly mark required fields, validate inline and provide accessible error summaries.
- **UI-04**: Successful saves update the relevant view and return to the record table or detail context; save/delete failures give a concise error and leave data unchanged.
- **UI-05**: Empty states explain the missing data and offer the relevant add action; loading and error states are clear and recoverable.
- **UI-06**: Dialogs have clear titles, support keyboard dismissal and preserve accessible keyboard focus.
- **UI-07**: Use persistent left navigation with Dashboard first; align page titles and primary actions, keep search/filters above tables, and allow horizontal overflow for the pipeline board.

### Theme

- **THEME-01**: Light mode is the default. A labeled sun/moon toggle appears at the top-right of every page header across all sections and lets the user switch modes. Remember the user's choice across reloads; do not follow the device's color-scheme setting.
- **THEME-02**: Apply the selected mode consistently to every section and shared component, including charts, dialogs, messages and status states. Define colors in shared theme tokens rather than scattered component overrides.
- **THEME-03**: Preserve the existing light-mode appearance apart from adding the theme toggle. In dark mode, use darkened versions of the existing brand hues for surfaces and accents. Text meets WCAG AA contrast: at least 4.5:1 for normal text and 3:1 for large text.

### Dashboard and pipeline

- **DASH-01**: Dashboard shows won revenue and won deal count grouped by month, open pipeline value and weighted value, stage pipeline/funnel values, recent activity and upcoming/overdue follow-ups.
- **DASH-02**: Won revenue uses deals currently Won and groups by actual close date, falling back to required close date when no actual close date is stored.
- **DASH-03**: Open pipeline excludes Won and Lost. Weighted value is deal value multiplied by probability and rounded to whole USD for display.
- **DASH-04**: Stage funnel totals include deals currently at each stage only; later-stage values are not counted again in earlier stages.
- **DASH-05**: Dashboard includes a line chart for monthly won revenue, a bar chart for monthly won deal count, a pipeline/funnel visual, summary tiles and a visually distinct overdue follow-up list. Data changes update without a page refresh.
- **DASH-06**: Summary tiles show the current local calendar month. Revenue and won-deal charts show the current month and five preceding calendar months; no period selector is required in the MVP.
- **PIPE-01**: Pipeline shows six fixed stage columns and deal cards with deal name, organization, value, probability and late state.
- **PIPE-02**: Board and column headers show open-deal total value and weighted revenue; Won and Lost cards remain visible but are excluded from open totals.
- **PIPE-03**: Dragging between columns changes stage and applies probability rules; dragging within a column changes persisted card order. A drop location determines the resulting position.
- **PIPE-04**: Moving a card updates totals and recent activity immediately. Each column can add a deal directly at that stage.

### Brand, architecture and completion

- **BRAND-01**: Use Instrument Sans for headings/body, Instrument Serif for accent text, JetBrains Mono for numbers/identifiers, and the light-mode palette of page `#F0F4F5`, white panels, Midnight `#073B4C`, Sea Green `#06D6A0`, Marigold `#FFC145`, Coral `#F78C6B`, Cerulean `#118AB2` and Raspberry `#EF476F`. Follow the specified color roles and keep bright small text darkened for legibility.
- **BRAND-02**: Panels are rounded without outlines; avoid one-edge borders and overused gradients. Use concise plain business English and always show currency with amounts.
- **BRAND-03**: Detail pages use a header, summary, linked-record sections and timeline. Empty states explain and offer an action; loading and errors are clear; overdue/late states use Raspberry and upcoming states use Cerulean or Midnight.
- **BRAND-04**: Define light- and dark-mode colors as shared named tokens. Dark-mode surface and accent tokens use darkened versions of the existing brand hues; all dark-mode text meets THEME-03 contrast ratios against its rendered background.
- **ARCH-01**: Use React/TypeScript with Vite, FastAPI, SQLAlchemy Core and SQLite, with frontend data obtained through a JSON API. Use maintained libraries for tables, charts and drag-and-drop.
- **ARCH-02**: API uses consistent JSON responses and HTTP status codes, reports field validation errors, and rejects invalid mutations.
- **ARCH-03**: Do not add dependencies for theme support unless the change plan justifies them.
- **DONE-01**: Pass backend pytest, frontend Vitest and Playwright Test with installed Chrome; tests use a separate database.
- **DONE-02**: Complete a real-browser walkthrough of every section and action, verify the visual design and primary user journey, and have no browser console errors.
- **DONE-03**: An end-to-end test verifies the theme toggle and persistence after reload. Save dashboard and pipeline screenshots in both modes under `docs/changes/dark-mode/`.

## Concerns and assumptions

1. **Offline behavior:** the MVP must work fully offline. It uses only the local application, local SQLite data and locally served frontend assets; no internet connection or external service is required.
2. **Linked-record deletion:** deletion cascades everywhere. Deleting an organization deletes its contacts, deals and activities. Deleting a contact deletes its deals and activities. Deleting a deal deletes its activities.
3. **The app is single-user and local.** Shared cloud storage and multi-device access are future work; no ownership or audit history is required.
4. **Modern desktop Chrome is the only supported browser.** Phone layouts are out of scope; both light and dark modes are supported on desktop.
5. **Time values use the computer's local timezone.** Dates are calendar dates; timestamps are persisted as ISO 8601 instants and presented in local time.
6. **Every deal requires a close date.** This applies to open, Won and Lost deals.
7. **Dark-mode token values:** The exact dark-mode hex values are not fixed here. Define them centrally and verify the specified text contrast against the rendered surfaces.

## Purpose

Accountable is a local, single-user sales CRM. It gives one salesperson one place to manage organizations, contacts, deals, activities, follow-ups and pipeline progress. It runs on the salesperson's own computer and is designed to grow into a broader business management system later.

The primary journey is:

1. Add an organization and a lead or customer.
2. Add a deal for that organization and contact.
3. Move the deal through stages and optionally change its probability.
4. Log an activity or follow-up.
5. See the deal and follow-up reflected on the dashboard.

## In scope

- Dashboard, organizations, contacts, deals and pipeline sections
- CRUD for organizations, contacts and deals
- Search and sortable table columns
- Contact status filtering
- Contact and deal detail pages with linked records
- Activities and follow-ups
- Deal stage changes and pipeline card ordering
- Light/dark theme switching and remembered preference
- Persistent local SQLite data
- Realistic sample data
- Sample-data reset

## Selected design

**Selected mockup:** [02-sales-ledger.html](/C:/Dev/accountable/docs/mockups/02-sales-ledger.html), with its screenshot at [02-sales-ledger.png](/C:/Dev/accountable/docs/mockups/02-sales-ledger.png).

The user chose this direction for the MVP dashboard. In light mode, use the floating left navigation, compact pale page surface, dark midnight weighted-pipeline hero, light white chart panels and JetBrains Mono data treatment as the dashboard's visual foundation. Dark mode preserves the layout and adapts its colors through the shared theme tokens. Preserve the brand color roles and plain language while implementing the real application:

- Keep the monthly sales overview as the primary heading
- Lead with the weighted pipeline hero
- Show revenue won, deals won and late deals as supporting figures
- Use a bar chart for won revenue and deal count
- Use a line chart for the revenue trend
- Keep follow-ups in a separate panel with overdue items visually distinct
- Use the same navigation and panel language on the remaining sections

## Out of scope

- Sign-in, accounts, permissions or audit attribution
- Shared or multi-device data
- Phone layouts
- AI features
- Email, calendar or phone integrations
- Currencies other than USD
- Reports beyond the dashboard
- Tags or custom fields
- Editing pipeline stages
- Import or export
- Backup or data export

## Records

### Organization

Fields:

- Name: required, text, 1-120 characters
- Website: optional, valid absolute URL
- Industry: optional, text, 1-80 characters
- Notes: optional, text

Relationships:

- Has many contacts
- Has many deals

### Contact

Fields:

- Name: required, text, 1-120 characters
- Email: optional, valid email address
- Phone: optional, text, 1-40 characters
- Job title: optional, text, 1-120 characters
- Organization: optional
- Status: required: Lead, Qualified or Customer

The Contacts table filters by status. A lead is represented only by `Status = Lead`; there is no separate lead record type.

### Deal

Fields:

- Name: required, text, 1-120 characters
- Organization: required
- Main contact: optional, but if set must belong to the selected organization
- Stage: required: New, Qualified, Proposal, Negotiation, Won or Lost
- Value: required, whole US dollars, zero or greater
- Probability of close: required, integer from 0 through 100
- Expected close date: required for every deal, including Won and Lost deals
- Actual close date: optional; applies to Won deals and is used for won-revenue grouping when present

Default probabilities:

| Stage | Probability |
|---|---:|
| New | 10% |
| Qualified | 25% |
| Proposal | 50% |
| Negotiation | 75% |
| Won | 100% |
| Lost | 0% |

When a deal moves to another stage, set probability to the stage default unless the probability was manually changed while in the current stage. A manual probability edit is retained until the next stage change.

Late deals are open deals whose expected close date is before today's local date. The table and pipeline card show a visible late state.

### Activity

Fields:

- Type: required: Note, Call or Email
- Related contact or deal: exactly one must be selected
- Description: required, text, 1-5000 characters
- Happened at: required timestamp entered and displayed in local time, persisted as an ISO 8601 instant
- Follow-up date: optional local date
- Done: false by default

Activities may be created, edited and deleted from a contact or deal detail page. Editing or deleting an activity is also available where its record is shown.

## Stage and timeline behavior

- Every deal stage change creates one timeline entry with text such as `Moved from Proposal to Negotiation`.
- Stage-change entries appear only once in the timeline and dashboard recent activity.
- A stage changed to the same stage does not create an entry.
- Activity entries appear newest first.
- Stage-change entries use the stage-change timestamp and display it in local time.
- Follow-ups remain on the dashboard while undone, then disappear after they are marked done.
- Marking a follow-up done does not delete or edit the activity.

## Deletion behavior

Every delete action opens a confirmation dialog. The dialog names the record and explicitly lists any linked records that will be affected.

The MVP behavior is:

- Deleting an organization deletes all contacts belonging to it, all deals belonging to it and all activities linked to those contacts or deals.
- Deleting a contact deletes all deals that list it as the main contact and all activities linked to it or to those deals.
- Deleting a deal deletes all activities linked to it.

## Dashboard

The dashboard is the landing page and is responsive to data changes without a page refresh.

It shows:

- Revenue won for the current local calendar month and monthly chart history for the current and five preceding months
- Won deal count for the current local calendar month and monthly chart history for the current and five preceding months
- Open pipeline value
- Open pipeline weighted value, calculated as each open deal's value multiplied by probability
- A visual pipeline by stage
- A sales funnel showing the value reaching each stage
- Recent activity, newest first
- Upcoming and overdue follow-ups

Calculation rules:

- Won revenue uses deal value for deals currently in Won, grouped by actual close date or expected close date if no actual close date is stored.
- Open deals exclude Won and Lost.
- Pipeline totals include open deals only.
- Weighted pipeline value is rounded to whole US dollars for display.
- The funnel shows the total deal value at each stage for deals currently in that stage. It does not include later-stage value twice.
- Recent activity combines manually logged activities and deal stage-change entries, newest first.
- A follow-up is overdue when its date is before today and `Done` is false.
- A follow-up is upcoming when its date is today or later and `Done` is false.

The dashboard includes at least:

- A line chart for won revenue by month
- A bar chart for won deal count by month
- A pipeline or funnel visual with stage value
- Summary tiles for won revenue, won deals, open value and weighted pipeline
- A follow-up list with overdue items visually distinct

## Pipeline board

- Six fixed columns: New, Qualified, Proposal, Negotiation, Won and Lost
- Cards show name, organization, value, probability and a late-deal indicator
- Board and column headers show total value and weighted revenue for open deals
- Won and Lost cards are included in the board but excluded from open totals
- Dragging a card between columns changes stage and applies stage-probability rules
- Dragging within a column changes its position
- Card position is persisted and survives refresh and restart
- Dropping at a location creates that exact position
- Moving a card updates totals and recent activity immediately
- Each column offers Add Deal and creates the deal in that column

Card ordering is scoped within a stage and persisted by an integer position. Moving or reordering cards normalizes positions so no gaps are left.

## Tables

The Organizations, Contacts and Deals tables provide:

- Search
- Sortable column headings
- Add action
- Edit action on each row
- Delete action on each row
- Clear empty states
- Pagination or virtual scrolling if needed for later growth

Organization and contact detail pages show linked deals and contacts as applicable.

Contacts support status filtering. Deals support sorting by close date, value, stage and name.

## Forms and validation

- Forms use clear labels, inline validation and accessible error summaries.
- Required fields are visibly marked.
- Unsaved changes use normal browser behavior; no special draft persistence is required.
- Saving success updates the relevant page and returns the user to the record table or detail page.
- Save and delete failures show a concise error and leave the data unchanged.

## Visual design

### Brand

- Headings and body: Instrument Sans
- Accent text and quotes: Instrument Serif
- Code, numbers and identifiers: JetBrains Mono
- Page background: `#F0F4F5`
- White panels and cards
- Midnight text: `#073B4C`
- Primary: Sea Green `#06D6A0`
- Secondary: Marigold `#FFC145`
- Tertiary: Coral `#F78C6B`
- Information: Cerulean `#118AB2`
- Highlight or alert: Raspberry `#EF476F`

Use Sea Green, Marigold and Coral for side-by-side pipeline stages or chart series. Add Cerulean and Raspberry when five series or states are needed. Use darkened forms of bright colors for small text on light surfaces.

All colors, including surface, text, accent and status colors for both modes, come from shared theme tokens. Dark mode uses darkened versions of the existing brand hues for its surfaces and accents. Do not scatter component-specific color overrides. Dark-mode text must meet WCAG AA contrast ratios of 4.5:1 for normal text and 3:1 for large text.

Panels use rounded corners and no outlines. Do not use gradient fills or borders along one edge.

Tone is plain business English, concise and direct. No exclamation marks or overly profound AI-style language.

### Layout

- Persistent left navigation on laptop and desktop
- Dashboard first in navigation
- Page heading and primary action aligned at the top
- Search and filters above tables
- Detail pages use a header, summary card, linked-record sections and timeline
- Pipeline board uses the full workspace width with horizontal overflow if needed
- Modals use clear titles, destructive confirmation states and keyboard dismissal

### States

- Empty: explain the missing data and offer the relevant Add action
- Loading: use restrained skeleton or progress states
- Error: show a concise recoverable message
- Late: use Raspberry for text or status, never as a decoration-only indicator
- Overdue: use Raspberry
- Upcoming: use Cerulean or Midnight
- Done: show subdued success styling

## Architecture

- React and TypeScript in `frontend/`
- Vite for the frontend
- FastAPI in `backend/`
- SQLAlchemy Core in the backend
- SQLite as local persistence
- Frontend data comes from JSON API endpoints
- Root npm scripts run frontend and backend together
- Popular maintained libraries are preferred for tables, charts and drag-and-drop

## API behavior

The JSON API provides CRUD operations for organizations, contacts, deals and activities, plus:

- Pipeline read and stage/reorder updates
- Dashboard aggregates
- Reset to sample data

API responses use JSON and consistent HTTP status codes. Validation errors identify the field and message. Mutating operations reject invalid relationships and state changes.

## Persistence and startup

- SQLite is initialized automatically when missing
- The database is filled with sample data only when it is new
- `npm run dev` starts frontend and backend together
- `npm run seed` resets to sample data
- Refreshes and restarts preserve user changes
- Tests use a separate database and cannot change the user's data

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
