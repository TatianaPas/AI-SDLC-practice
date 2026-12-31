# Deals

### Deal

Fields:

- Name: required, text, 1-120 characters
- Organization: required
- Main contact: optional, but if set must belong to the selected organization
- Stage: required: New, Qualified, Proposal, Negotiation, Won or Lost
- Value: required, whole US dollars, zero or greater
- Probability of close: required, integer from 0 through 100
- Expected close date: required for every deal, including Won and Lost deals
- Actual close date: optional; applies to Won deals and is used for won-revenue grouping when present

Default probabilities:

| Stage | Probability |
|---|---:|
| New | 10% |
| Qualified | 25% |
| Proposal | 50% |
| Negotiation | 75% |
| Won | 100% |
| Lost | 0% |

When a deal moves to another stage, set probability to the stage default unless the probability was manually changed while in the current stage. A manual probability edit is retained until the next stage change.

Late deals are open deals whose expected close date is before today's local date. The table and pipeline card show a visible late state.

## Stage and timeline behavior

- Every deal stage change creates one timeline entry with text such as `Moved from Proposal to Negotiation`.
- Stage-change entries appear only once in the timeline and dashboard recent activity.
- A stage changed to the same stage does not create an entry.
- Activity entries appear newest first.
- Stage-change entries use the stage-change timestamp and display it in local time.
- Follow-ups remain on the dashboard while undone, then disappear after they are marked done.
- Marking a follow-up done does not delete or edit the activity.

The deal stores its added-by and last-changed-by users. The UI shows who added the deal, not who last changed it.

### Requirement IDs

- **DEAL-01**: Deals have a required 1-120 character name, organization, stage, whole-dollar USD value of zero or greater, probability from 0 to 100 and required expected close date. Actual close date is optional and is entered when a Won deal's actual date differs from its expected date.
- **DEAL-02**: A deal's optional main contact must belong to its selected organization.
- **DEAL-03**: Fixed stages and default probabilities are New 10%, Qualified 25%, Proposal 50%, Negotiation 75%, Won 100% and Lost 0%.
- **DEAL-04**: A real stage change sets the new stage's default probability; a manually set probability remains until the next real stage change. A same-stage update does not count as a stage change.
- **DEAL-05**: A deal is late only when it is open and its expected close date is before the computer's local date; show late state in the Deals table and pipeline card.
- **DEAL-06**: A deal detail page shows its organization, main contact, deal details and timeline.
- **DEAL-07**: The deal stores added-by and last-changed-by users; its UI shows added-by attribution.
