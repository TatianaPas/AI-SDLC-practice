# Accountable Overview

This document describes the Accountable product baseline for implementation and review. It supersedes historical change documents for decisions about current behavior.

These IDs identify the normative requirements in this document. Historical change plans may explain how individual requirements were implemented, but this specification is the current authority for product behavior.

## Problem

A small business keeps track of customers and sales in spreadsheets, inboxes and people's heads. Nobody can see at a glance which companies it deals with, who its contacts are, what's in the sales pipeline, what happened last with a customer or what needs doing next.

## Concerns and assumptions

1. **Internet and Supabase:** the deployed app requires an internet connection and Supabase for authentication and Postgres data. Unit and end-to-end test databases run locally and do not require Supabase or internet access.
2. **Linked-record deletion:** deletion cascades everywhere. Deleting an organization deletes its contacts, deals and activities. Deleting a contact deletes its deals and activities. Deleting a deal deletes its activities.
3. **The app is shared and account-based.** Signed-in team members share the same organizations, contacts, deals and activities. Everyone has equal access; roles and permissions are out of scope. Each record and activity has an added-by user and a last-changed-by user for storage, while the UI shows only who added it.
4. **Modern desktop Chrome is the supported browser.** Light, dark and system themes are supported. Responsive layouts remain usable on smaller screens, but phone-specific workflows are not a separate product target.
5. **Time values use the computer's local timezone.** Dates are calendar dates; timestamps are persisted as ISO 8601 instants and presented in local time.
6. **Every deal requires a close date.** This applies to open, Won and Lost deals.
7. **Theme token values:** Light and dark mode use the centrally defined brand tokens. Dark-mode text must meet WCAG AA contrast ratios.

## Purpose

Accountable is a shared sales CRM for a small team. It gives each signed-in team member one place to manage organizations, contacts, deals, activities, follow-ups and pipeline progress.

The primary journey is:

1. Add an organization and a lead or customer.
2. Add a deal for that organization and contact.
3. Move the deal through stages and optionally change its probability.
4. Log an activity or follow-up.
5. See the deal and follow-up reflected on the dashboard.

## In scope

- Dashboard, organizations, contacts, deals and pipeline sections
- CRUD for organizations, contacts and deals
- Global search across organizations, contacts and deals
- Table search and sortable table columns
- Contact status filtering
- Contact and deal detail pages with linked records
- Activities and follow-ups
- Deal stage changes and pipeline card ordering
- Email/password sign-in and sign-out
- Added-by attribution on records and activities
- User initials menu with Light, Dark and System theme choices
- Persistent Postgres data in Supabase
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

- Sign-up pages
- Google, magic-link or password-reset sign-in
- Roles and permissions
- UI display of last-changed attribution
- Moving existing local SQLite data into Supabase
- AI features
- Email, calendar or phone integrations
- Currencies other than USD
- Reports beyond the dashboard
- Tags or custom fields
- Editing pipeline stages
- Import or export
- Backup or data export
