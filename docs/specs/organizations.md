# Organizations

### Organization

Fields:

- Name: required, text, 1-120 characters
- Website: optional, valid absolute URL
- Industry: optional, text, 1-80 characters
- Notes: optional, text

Relationships:

- Has many contacts
- Has many deals

### Requirement IDs

- **ORG-01**: Organizations have a required 1-120 character name and optional valid absolute website URL, industry (up to 80 characters) and notes.
- **ORG-02**: An organization has many contacts and many deals; its detail page shows its linked contacts and deals.
