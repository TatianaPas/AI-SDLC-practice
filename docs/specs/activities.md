# Activities

### Activity

Fields:

- Type: required: Note, Call or Email
- Related contact or deal: exactly one must be selected
- Description: required, text, 1-5000 characters
- Happened at: required timestamp entered and displayed in local time, persisted as an ISO 8601 instant
- Follow-up date: optional local date
- Done: false by default

Activities may be created, edited and deleted from a contact or deal detail page. Editing or deleting an activity is also available where its record is shown.

### Requirement IDs

- **ACT-01**: An activity has Note, Call or Email type, a 1-5000 character description, happened-at timestamp, optional follow-up date and Done state defaulting to false.
- **ACT-02**: Each activity relates to exactly one contact or one deal, and can be created, edited and deleted from its record context.
- **ACT-03**: Persist activity timestamps as ISO 8601 instants; display and enter them in the computer's local timezone. Deal close dates and follow-up dates are calendar dates.
