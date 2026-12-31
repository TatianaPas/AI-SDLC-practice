# Authentication and Users

## Authentication

The app uses Supabase Auth email/password sign-in. It has no sign-up page, password reset, magic-link or Google sign-in. People are added in the Supabase dashboard.

Signed out:

- Every page shows the sign-in screen
- Every API route refuses unauthenticated requests
- The browser retains no secret other than the Supabase publishable key

Signed in:

- The browser sends the Supabase access token with API requests
- The backend validates the token on every request
- The backend derives the user identity from token claims
- The browser never supplies or chooses its own user identity

Sign-out ends the browser session and returns to the sign-in screen.

## User attribution

Every organization, contact, deal and activity stores:

- Added-by user
- Last-changed-by user

The UI shows who added an organization, contact, deal or activity. It does not show who last changed it. Every authenticated team member can create and change every record; roles and permissions are not supported.

## User menu

A menu opens from a control showing the signed-in user's initials.

The menu contains:

- Theme: Light, Dark or System
- Sign out

Light is the default for a first-time choice. System follows the device's color-scheme setting. A user's theme choice persists across reloads. The theme applies consistently to the app, including dialogs and charts.

## Global search

The top bar includes one search field that searches organization, contact and deal names. It matches any part of a name, ignores letter case and provides navigable results. Search behavior is identical across SQLite tests and Supabase Postgres.

## Requirement IDs

- **AUTH-01**: Every page requires sign-in and every API route rejects missing or invalid authentication.
- **AUTH-02**: Supabase Auth provides email/password sign-in only; users are created in the Supabase dashboard and sign-out returns to sign-in.
- **AUTH-03**: The browser holds only the publishable key. The backend validates the token on every request and derives the current user from token claims, never request data.
- **AUTH-04**: Organizations, contacts, deals and activities store added-by and last-changed-by users; the UI shows only added-by attribution.
- **AUTH-05**: Team members have equal access to all records; there are no roles or permissions.
- **AUTH-06**: The user menu opens from the user's initials and contains Light, Dark and System theme choices plus Sign out.
- **AUTH-07**: Global search finds organization, contact and deal names by partial, case-insensitive name matching.
