# User Interface

## Tables

The Organizations, Contacts and Deals tables provide:

- Table search
- Sortable column headings
- Add action
- Edit action on each row
- Delete action on each row
- Clear empty states
- Pagination or virtual scrolling if needed for later growth

Organization and contact detail pages show linked deals and contacts as applicable.

The top bar contains one global search box. It ignores case and finds organizations, contacts and deals by a matching part of their name. Results are navigable and may be shown in a combined list. The same case-insensitive behavior applies to SQLite and Postgres implementations.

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

### Requirement IDs

- **UI-01**: Organizations, Contacts and Deals tables provide search, sortable headings, add, edit and delete actions. The top bar provides case-insensitive global search across organization, contact and deal names.
- **UI-02**: Contacts can be filtered by status; Deals can be sorted by close date, value, stage and name.
- **UI-03**: Forms have clear labels, visibly mark required fields, validate inline and provide accessible error summaries.
- **UI-04**: Successful saves update the relevant view and return to the record table or detail context; save/delete failures give a concise error and leave data unchanged.
- **UI-05**: Empty states explain the missing data and offer the relevant add action; loading and error states are clear and recoverable.
- **UI-06**: Dialogs have clear titles, support keyboard dismissal and preserve accessible keyboard focus.
- **UI-07**: Use persistent left navigation with Dashboard first; align page titles and primary actions, keep search/filters above tables, and allow horizontal overflow for the pipeline board.
- **THEME-01**: The theme selector lives in the user menu under the user's initials. It offers Light, Dark and System. Light is the default unless the user has previously chosen a mode. System follows the device setting. Remember the user's choice across reloads.
- **THEME-02**: Apply the selected mode consistently to every section and shared component, including charts, dialogs, messages and status states. Define colors in shared theme tokens rather than scattered component overrides.
- **THEME-03**: Preserve the established brand appearance in Light mode. In Dark mode, use darkened versions of the existing brand hues for surfaces and accents. Text meets WCAG AA contrast: at least 4.5:1 for normal text and 3:1 for large text.
- **BRAND-01**: Use Instrument Sans for headings/body, Instrument Serif for accent text, JetBrains Mono for numbers/identifiers, and the light-mode palette of page `#F0F4F5`, white panels, Midnight `#073B4C`, Sea Green `#06D6A0`, Marigold `#FFC145`, Coral `#F78C6B`, Cerulean `#118AB2` and Raspberry `#EF476F`. Follow the specified color roles and keep bright small text darkened for legibility.
- **BRAND-02**: Panels are rounded without outlines; avoid one-edge borders and overused gradients. Use concise plain business English and always show currency with amounts.
- **BRAND-03**: Detail pages use a header, summary, linked-record sections and timeline. Empty states explain and offer an action; loading and errors are clear; overdue/late states use Raspberry and upcoming states use Cerulean or Midnight.
- **BRAND-04**: Define light- and dark-mode colors as shared named tokens. Dark-mode surface and accent tokens use darkened versions of the existing brand hues; all dark-mode text meets THEME-03 contrast ratios against its rendered background.
