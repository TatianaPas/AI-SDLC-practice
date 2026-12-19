from datetime import date

from backend.app.rules import DEFAULT_PROBABILITIES, is_late


def test_stage_probability_defaults():
    assert DEFAULT_PROBABILITIES == {
        "New": 10,
        "Qualified": 25,
        "Proposal": 50,
        "Negotiation": 75,
        "Won": 100,
        "Lost": 0,
    }


def test_late_deal_rules():
    today = date(2026, 12, 20)
    assert is_late("Proposal", date(2026, 12, 19), today)
    assert not is_late("Proposal", date(2026, 12, 20), today)
    assert not is_late("Won", date(2026, 12, 1), today)
