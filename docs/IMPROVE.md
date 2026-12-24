# Improve the harness

Run this at Deploy, after review fixes and before the merge.

1. Compare review findings with earlier findings and status notes. Record what was corrected and which checks caught each issue.
2. For a repeated mistake, add a deterministic regression test to an existing check when possible. Test through the affected integration point, not only a helper; pin time and timezone for date-boundary cases. If it cannot be tested, add a correction to `AGENTS.md` or `docs/REVIEW.md`, or suggest a `docs/STANDARDS.md` change for the person to make.
3. Remove or update instructions and status notes that are now out of date.
4. Improve this procedure using what was learned. Do this last.
