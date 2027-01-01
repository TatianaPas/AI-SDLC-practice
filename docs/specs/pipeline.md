# Pipeline

## Pipeline board

- Six fixed columns: New, Qualified, Proposal, Negotiation, Won and Lost
- Cards show name, organization, value, probability and a late-deal indicator
- Board and column headers show total value and weighted revenue for open deals
- Won and Lost cards are included in the board but excluded from open totals
- Dragging a card between columns changes stage and applies stage-probability rules
- Dragging within a column changes its position
- Card position is persisted and survives refresh and restart
- Dropping at a location creates that exact position
- Moving a card updates totals and recent activity immediately
- Each column offers Add Deal and creates the deal in that column

Card ordering is scoped within a stage and persisted by an integer position. Moving or reordering cards normalizes positions so no gaps are left.

### Requirement IDs

- **PIPE-01**: Pipeline shows six fixed stage columns and deal cards with deal name, organization, value, probability and late state.
- **PIPE-02**: Board and column headers show open-deal total value and weighted revenue; Won and Lost cards remain visible but are excluded from open totals.
- **PIPE-03**: Dragging between columns changes stage and applies probability rules; dragging within a column changes persisted card order. A drop location determines the resulting position.
- **PIPE-04**: Moving a card updates totals and recent activity immediately. Each column can add a deal directly at that stage.
