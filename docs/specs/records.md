# Relationships and Deletion

### Requirement IDs

- **REL-01**: Reject invalid organization/contact relationships and invalid record references without changing data.
- **DEL-01**: Every delete action requires confirmation and explains/counts linked records affected before deletion.
- **DEL-02**: Deleting an organization cascades to its contacts, deals and their activities.
- **DEL-03**: Deleting a contact cascades to deals listing it as main contact and to activities linked to it.
- **DEL-04**: Deleting a deal cascades to activities linked to it.
- **TIME-01**: Every actual deal stage change creates exactly one timeline entry; no entry is created when the stage is unchanged.
- **TIME-02**: Contact and deal timelines show activities newest first and include stage-change entries.
- **TIME-03**: Dashboard recent activity combines manually logged activities and stage-change entries newest first.
- **TIME-04**: Follow-ups remain visible on the dashboard while undone; a follow-up is overdue before today and upcoming today or later. Marking done removes it from the unfinished list without deleting the activity.

## Deletion behavior

Every delete action opens a confirmation dialog. The dialog names the record and explicitly lists any linked records that will be affected.

The MVP behavior is:

- Deleting an organization deletes all contacts belonging to it, all deals belonging to it and all activities linked to those contacts or deals.
- Deleting a contact deletes all deals that list it as the main contact and all activities linked to it or to those deals.
- Deleting a deal deletes all activities linked to it.
