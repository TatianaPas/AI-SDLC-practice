# Review policy

Every change is reviewed against this policy before it merges. The reviewer reports its findings and doesn't change any code.

## Passes

Make a separate pass over every change for each of these:

- **Bugs:** the code does what it's meant to, including when something goes wrong.
- **Security:** no secrets or personal data are exposed, and nobody can do what they shouldn't.
- **Matches spec.md, the touched docs/specs area files and plan.md:** the change does what those documents say, with nothing missing and nothing extra. Read `docs/spec.md` for the product summary and index, then check every detailed area file that the change touches. Flag code that the spec summary and touched area files do not describe.
- **Matches docs/STANDARDS.md:** the change follows the repository's coding, comment, frontend, backend and testing standards.

## Important

An Important finding must be fixed before the change merges. A finding is Important if the change breaks behavior that should work, leaks data or breaks a rule in AGENTS.md.

## Nits

A nit is a small point, such as style or naming, that doesn't block the merge. Report at most five per review.
