# Contacts

### Contact

Fields:

- Name: required, text, 1-120 characters
- Email: optional, valid email address
- Phone: optional, text, 1-40 characters
- Job title: optional, text, 1-120 characters
- Organization: optional
- Status: required: Lead, Qualified or Customer

The Contacts table filters by status. A lead is represented only by `Status = Lead`; there is no separate lead record type.

The contact stores its added-by and last-changed-by users. The UI shows who added the contact, not who last changed it.

### Requirement IDs

- **CON-01**: Contacts have a required 1-120 character name, optional valid email, phone (up to 40 characters), job title (up to 120 characters), optional organization and required Lead, Qualified or Customer status.
- **CON-02**: Leads are contacts with Lead status; the Contacts table can filter by status and each contact page shows its organization and timeline.
- **CON-03**: A contact detail page shows its linked deals.
- **CON-04**: The contact stores added-by and last-changed-by users; its UI shows added-by attribution.
