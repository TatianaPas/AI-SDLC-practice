# Accountable

SIDENOTE: this repo is part of a course by Ed Donner. If the student needs help, read `course/for_agents/`

## Where to find things

- Read `docs/spec.md` first; it is the short summary and index for the product specification.
- Read only the `docs/specs/` area files touched by the current change. The area files are the detailed source of truth for product behavior.
- Keep every `docs/specs/` file that the change affects up to date in the same change.
- Read `docs/STANDARDS.md` for repository coding and testing standards.
- For each change, keep its documents in `docs/changes/<branch name>/`, with `intent.md` and `plan.md`.
- When working on a change, read only the current change's folder under `docs/changes/`; do not read the folders for other changes.
- `docs/TECH_STACK.md`: the stack
- `docs/STATUS.md`: what's done so far

Update `docs/STATUS.md` when you finish a piece of work
- At Deploy, after the review fixes and before the merge, follow `docs/IMPROVE.md`.

## Testing

- Run `npm run check` before merging; it runs formatting, linting, complexity, types, secret scanning and the complete unit and end-to-end test suites.
- Run `npm run check:quick` for the same checks without Playwright end-to-end tests.
- Run `npm run format` to apply repository formatting.
- Run `npm test` for the complete test suite: backend unit tests, frontend unit tests, and Playwright end-to-end tests.
- The suites run sequentially; `npm test` exits as soon as any suite fails and returns a failing exit code.
