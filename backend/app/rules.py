from datetime import date
import os

STAGES = ["New", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]
DEFAULT_PROBABILITIES = {
    "New": 10,
    "Qualified": 25,
    "Proposal": 50,
    "Negotiation": 75,
    "Won": 100,
    "Lost": 0,
}
CONTACT_STATUSES = ["Lead", "Qualified", "Customer"]
ACTIVITY_TYPES = ["Note", "Call", "Email"]


def is_late(stage: str, expected_close_date: date, today: date) -> bool:
    return stage not in ("Won", "Lost") and expected_close_date < today


def today() -> date:
    configured = os.getenv("ACCOUNTABLE_TODAY")
    if configured:
        return date.fromisoformat(configured)
    return date.today()
