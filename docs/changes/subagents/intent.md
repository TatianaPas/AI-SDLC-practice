# Intent

Add two reusable workspace agents for this project: a read-only branch reviewer guided by `docs/REVIEW.md`, and a browser UI checker guided by `docs/spec.md` and the Accountable brand skill. Both agents should use Sonnet. Use agent-scoped pre-tool hooks to limit reviewer terminal commands to read-only Git inspection and restrict UI screenshots to the git-ignored `.playwright-mcp/` directory. Neither agent may change application code. Leave commits to the user.
