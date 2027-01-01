# Plan

1. Configure the repository's Prettier format and check scripts to preserve/accept the file's existing line endings.
2. Limit backend authentication checks to API paths and cover unauthenticated page/API requests.
3. Run `npm run format`.
4. Run `npm run check:quick` to verify formatting, lint, type, secret-scan, and unit checks.
5. Record the result in `docs/STATUS.md`.

## Result

All five steps completed. `npm run check:quick` passes.
