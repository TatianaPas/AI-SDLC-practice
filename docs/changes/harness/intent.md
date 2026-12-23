# Intent: harness and CI

## Problem

The repository has project checks, but they are not automatically run before commits, when the coding agent finishes a turn, or on GitHub. The agent also needs to be prevented from editing the local `.env` file.

## Proposed outcome

- Add a Lefthook pre-commit hook that formats staged files, then runs lint, type checks and gitleaks without running tests.
- Add a Copilot `agentStop` hook that runs `npm run check:quick`, reports failures for correction, and allows the agent to stop after one blocked continuation.
- Add a Copilot `preToolUse` hook that denies tool calls which target `.env`.
- Add a GitHub Actions workflow that scans the repository with gitleaks before installing Node and uv, then runs `npm run check` on every branch push and uploads the Playwright report on failure.
- Add a Deploy-time harness improvement step after review fixes and before merging.

## Constraints

- Use the repository's existing formatting and check commands.
- Do not add tests to the pre-commit path.
- Do not read, edit or expose local `.env` values.
- Keep the stop hook bounded to one blocked continuation.

## Success criteria

1. The pre-commit hook formats staged supported files before running lint, types and gitleaks.
2. The coding-agent hook runs `npm run check:quick`, reports failures, and honors `stop_hook_active` to prevent repeated blocking.
3. Attempts by tools to access `.env` are denied, while `.env.example` remains accessible.
4. The CI workflow scans secrets before setup, runs the full check on every push, and uploads a generated Playwright report when a check fails.
5. At Deploy, the harness improvement step reviews repeated mistakes and updates guidance or checks where needed.
6. Each hook is exercised with a focused test, and `npm run check:quick` passes.
