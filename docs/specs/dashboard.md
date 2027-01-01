# Dashboard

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

### Requirement IDs

- **DASH-01**: Dashboard shows won revenue and won deal count grouped by month, open pipeline value and weighted value, stage pipeline/funnel values, recent activity and upcoming/overdue follow-ups.
- **DASH-02**: Won revenue uses deals currently Won and groups by actual close date, falling back to required close date when no actual close date is stored.
- **DASH-03**: Open pipeline excludes Won and Lost. Weighted value is deal value multiplied by probability and rounded to whole USD for display.
- **DASH-04**: Stage funnel totals include deals currently at each stage only; later-stage values are not counted again in earlier stages.
- **DASH-05**: Dashboard includes a line chart for monthly won revenue, a bar chart for monthly won deal count, a pipeline/funnel visual, summary tiles and a visually distinct overdue follow-up list. Data changes update without a page refresh.
- **DASH-06**: Summary tiles show the current local calendar month. Revenue and won-deal charts show the current month and five preceding calendar months; no period selector is required in the MVP.
