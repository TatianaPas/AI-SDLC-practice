# Plan

1. Add `.github/agents/reviewer.agent.md` with review criteria, read-only command limits, and a severity-ordered report format; enforce the terminal command allowlist with an agent-scoped pre-tool hook.
2. Add `.github/agents/ui-check.agent.md` with Playwright MCP instructions, the app routes to inspect in both themes, screenshot handling, and a page-grouped findings format; enforce screenshot paths with an agent-scoped pre-tool hook.
3. Update `docs/STATUS.md` to record the project agents.
4. Verify the agent files, docs, and worktree changes without running commands that modify or commit user work.
