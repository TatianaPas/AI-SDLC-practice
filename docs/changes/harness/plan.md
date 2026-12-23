# Plan: harness hooks

## Files that change

- `package.json` and `package-lock.json`: install Lefthook and install its Git hook on package setup.
- `.lefthook.yml`: format staged frontend/config and backend files, then run lint, type and gitleaks checks sequentially.
- `.github/hooks/accountable.json`: register Copilot turn-stop and pre-tool-use hooks.
- `.github/hooks/check-quick.cjs`: run the quick checks, return failures to the agent, and allow the stop after one block.
- `.github/hooks/protect-env.cjs`: deny tool operations targeting `.env`.
- `docs/changes/harness/intent.md`, `docs/changes/harness/plan.md` and `docs/STATUS.md`: document the change.

## Order of work

1. Add and install Lefthook; configure ordered formatting and checks without tests.
2. Add the Copilot workspace hooks and their command scripts.
3. Document the change and validate each hook with staged files or representative event payloads.
4. Run `npm run check:quick`.

## Risks

- Copilot agent hooks are in preview and require the Copilot session target, a trusted workspace and hooks enabled.
- The turn-stop command must return its failure output as valid JSON and must check `stop_hook_active` before invoking another blocking run.
- Staged formatters must re-stage their changed files so the commit contains the formatted versions.

## Proof

- Run Lefthook's installed `pre-commit` hook against staged representative files; confirm formatting precedes lint, types and gitleaks, and that no test command runs.
- Feed representative success, failure and already-blocked `agentStop` payloads to the check hook; verify one block maximum and failure details in its reason.
- Feed `.env`, `.env.example` and ordinary path inputs to the protection hook; verify `.env` targets are denied and other paths remain allowed.
- Run `npm run check:quick`.
