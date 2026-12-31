# Architecture and Persistence

## Architecture

- React and TypeScript in `frontend/`
- Vite for the frontend
- FastAPI in `backend/`
- SQLAlchemy Core in the backend
- Supabase Auth for authentication
- Supabase Postgres as production persistence
- Frontend data comes from JSON API endpoints
- FastAPI serves the built frontend and API in deployment
- Root npm scripts run frontend and backend together
- Popular maintained libraries are preferred for tables, charts and drag-and-drop

## API behavior

The JSON API provides CRUD operations for organizations, contacts, deals and activities, plus:

- Pipeline read and stage/reorder updates
- Dashboard aggregates
- Reset to sample data

API responses use JSON and consistent HTTP status codes. Validation errors identify the field and message. Mutating operations reject invalid relationships and state changes.

Every API route, including health and readiness routes, requires a valid Supabase access token. The backend validates the token on every request and derives the current user from the token. It never accepts a user identity from request data. Public API access is not supported.

## Persistence and startup

- Production data lives in Supabase Postgres; the browser receives only the Supabase publishable key
- Database and Supabase settings come from `DATABASE_URL`, `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`
- Supabase starts with the sample data
- `npm run dev` starts frontend and backend together
- `npm run seed` can reset local test/setup data; it does not migrate or reset the live Supabase database
- Refreshes and restarts preserve user changes
- Tests use separate SQLite databases and never call Supabase
- Database migrations run when the deployed web service starts
- Render deploys one FastAPI web service that serves the built frontend and API at its `onrender.com` address through `render.yaml`; Supabase settings are entered in Render, not stored in `render.yaml`

### Requirement IDs

- **SYS-01**: Build a shared small-team sales CRM with Dashboard, Organizations, Contacts, Deals and Pipeline sections; Dashboard is the landing page.
- **SYS-02**: Run locally with `npm run dev`, which starts the frontend and backend together on Windows, macOS and Linux.
- **SYS-03**: Require Supabase for deployed authentication and persistence, while keeping tests independent of Supabase and the internet.
- **SYS-04**: Persist all changes in Supabase Postgres across browser refreshes and application restarts. Supabase starts with sample data.
- **SYS-05**: Provide realistic sample data with 5-10 organizations, 10-20 contacts and approximately 20 deals, covering every stage/status and upcoming, overdue and completed activities.
- **SYS-06**: Support modern desktop Chrome in light, dark and system themes. Dashboard and common actions feel immediate on a typical laptop or desktop.
- **SYS-07**: Use the selected Sales Ledger mockup as the dashboard's visual foundation and follow the brand requirements below.
- **SYS-08**: Deploy FastAPI and the built frontend as one Render web service. Run migrations at startup and keep Supabase secrets in the Render environment.
- **ARCH-01**: Use React/TypeScript with Vite, FastAPI, SQLAlchemy Core and Supabase Postgres, with frontend data obtained through a JSON API. Tests use SQLite. Use maintained libraries for tables, charts and drag-and-drop.
- **ARCH-02**: Require authentication on every API route. Derive the user only from validated Supabase token claims; use consistent JSON responses and HTTP status codes and reject invalid mutations.
- **ARCH-03**: Do not add dependencies for theme support unless the change plan justifies them.
