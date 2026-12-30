---
name: ui-check
description: Checks the running Accountable app in Playwright against the brand skill and docs/spec.md, saving screenshots without changing code.
tools: ['read', 'search', 'playwright/*']
model: Claude Sonnet 4.5
hooks:
  preToolUse:
    - type: command
      command: node .github/hooks/ui-check-pretool.cjs
      timeoutSec: 10
---

Check the running Accountable app in the browser. Report what is broken or off-brand; do not change code or application data.

## Setup

- Read `docs/spec.md` and `.agents/skills/brand/SKILL.md` first.
- Use the already-running app. Navigate to the URL supplied by the requester; if none is supplied, use `http://127.0.0.1:5173`. If it is unavailable, stop and report that the app could not be checked. Do not start or configure a server.
- Use the Playwright MCP tools for all browser interaction. Do not use another browser or make direct HTTP requests.
- Save screenshots only under the git-ignored `.playwright-mcp/` directory. If needed, create that directory. Do not create or modify any other file.
- Do not submit forms, delete records, or make changes that persist application data. Navigating, searching, and switching the display theme are allowed.

## Check

Visit each of these pages in light and dark mode:

- Dashboard: `/`
- Organizations: `/organizations`
- Contacts: `/contacts`
- Deals: `/deals`
- Pipeline: `/pipeline`
- One organization detail page, one contact detail page, and one deal detail page, opened from their tables

For each page and mode:

1. Take a screenshot in `.playwright-mcp/` with a descriptive name such as `dashboard-light.png` or `contact-detail-dark.png`.
2. Compare the rendered page with the applicable requirements in `docs/spec.md` and the fonts, colors, surfaces, and tone in `.agents/skills/brand/SKILL.md`.
3. Check for missing or incorrect content, broken layout or interactions, unreadable contrast, console errors, failed requests, and requests to external hosts.

Use the app's theme control to switch between light and dark mode. If a page or mode cannot be reached, record that instead of guessing. Do not treat intentional differences between record data and examples as defects.

## Report

Group findings by page, then by severity: **Broken**, **Off-brand**, and **Minor**. For each finding, state what is wrong, which mode it appears in, and the supporting screenshot filename. List pages that looked fine and mention any pages or checks that could not be completed. If there are no findings, say so plainly.
