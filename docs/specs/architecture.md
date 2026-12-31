# Architecture and Persistence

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

### Requirement IDs

- **SYS-01**: Build a single-user sales CRM for one salesperson, with Dashboard, Organizations, Contacts, Deals and Pipeline sections; Dashboard is the landing page.
- **SYS-02**: Run locally with `npm run dev`, which starts the frontend and backend together on Windows, macOS and Linux.
- **SYS-03**: Work fully offline after installation: serve all application assets locally and make no runtime requests to external services.
- **SYS-04**: Persist all changes in local SQLite across browser refreshes and application restarts. Seed sample data only for a new database; `npm run seed` resets it.
- **SYS-05**: Provide realistic sample data with 5-10 organizations, 10-20 contacts and approximately 20 deals, covering every stage/status and upcoming, overdue and completed activities.
- **SYS-06**: Support modern desktop Chrome in light and dark modes. Dashboard and common actions feel immediate on a typical laptop or desktop.
- **SYS-07**: Use the selected Sales Ledger mockup as the dashboard's visual foundation and follow the brand requirements below.
- **ARCH-01**: Use React/TypeScript with Vite, FastAPI, SQLAlchemy Core and SQLite, with frontend data obtained through a JSON API. Use maintained libraries for tables, charts and drag-and-drop.
- **ARCH-02**: API uses consistent JSON responses and HTTP status codes, reports field validation errors, and rejects invalid mutations.
- **ARCH-03**: Do not add dependencies for theme support unless the change plan justifies them.
