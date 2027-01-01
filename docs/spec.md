# Accountable Product Specification

Accountable is a shared sales CRM for a small team. Users sign in with Supabase Auth and manage organizations, contacts, deals, activities, follow-ups and pipeline progress. It stores live data in Postgres on Supabase, provides Dashboard, Organizations, Contacts, Deals and Pipeline views, and shows which user added each record or activity.

This summary links to the detailed product specification by area:

- [Overview](./specs/overview.md) - purpose, scope, assumptions and product journey
- [Organizations](./specs/organizations.md) - organization records and relationships
- [Contacts](./specs/contacts.md) - contact records and statuses
- [Deals](./specs/deals.md) - deal records, stages, probabilities and close dates
- [Activities](./specs/activities.md) - activities, follow-ups and timelines
- [Relationships and deletion](./specs/records.md) - cross-record references, cascades and timeline rules
- [Dashboard](./specs/dashboard.md) - dashboard totals, charts and follow-ups
- [Pipeline](./specs/pipeline.md) - pipeline columns, cards and ordering
- [User interface](./specs/ui.md) - tables, forms, theme, brand and states
- [Authentication and users](./specs/authentication.md) - sign-in, sessions, user menu and global search
- [Architecture and persistence](./specs/architecture.md) - runtime, API, stack and data storage
- [Testing and completion](./specs/testing.md) - acceptance tests and definition of done

Historical change documents do not override these specifications.
