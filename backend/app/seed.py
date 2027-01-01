from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, select

from .database import (
    activities,
    contacts,
    database_path,
    deals,
    get_engine,
    organizations,
    stage_history,
)
from .rules import today as fixed_today


def reset_database():
    engine = get_engine()
    with engine.begin() as conn:
        for table in (stage_history, activities, deals, contacts, organizations):
            conn.execute(delete(table))
    return seed_database()


def seed_database():
    engine = get_engine()
    with engine.begin() as conn:
        if conn.execute(select(organizations.c.id).limit(1)).first():
            return False

        org_ids = []
        attribution = {
            "added_by_id": "seed-user",
            "added_by_name": "Sample User",
            "last_changed_by_id": "seed-user",
            "last_changed_by_name": "Sample User",
        }
        orgs = [
            (
                "Apex Labs",
                "https://apexlabs.example",
                "Software",
                "Cloud platform customer.",
            ),
            (
                "Northwind Health",
                "https://northwind.example",
                "Healthcare",
                "Regional care network.",
            ),
            (
                "Lumen Works",
                "https://lumen.example",
                "Design",
                "Independent brand studio.",
            ),
            (
                "Harbor Co",
                "https://harbor.example",
                "Retail",
                "Consumer goods distributor.",
            ),
            (
                "Summit Audit",
                "https://summit.example",
                "Professional Services",
                "Audit and advisory firm.",
            ),
            (
                "Brightpath",
                "https://brightpath.example",
                "Education",
                "Learning technology provider.",
            ),
            (
                "Cedar Systems",
                "https://cedar.example",
                "Technology",
                "Industrial systems integrator.",
            ),
        ]
        for row in orgs:
            result = conn.execute(
                organizations.insert().values(
                    name=row[0],
                    website=row[1],
                    industry=row[2],
                    notes=row[3],
                    **attribution,
                )
            )
            org_ids.append(result.inserted_primary_key[0])

        contact_rows = [
            (
                "Jordan Lee",
                "jordan@apexlabs.example",
                "555-0101",
                "Operations Director",
                org_ids[0],
                "Customer",
            ),
            (
                "Priya Shah",
                "priya@northwind.example",
                "555-0102",
                "VP Procurement",
                org_ids[1],
                "Qualified",
            ),
            (
                "Morgan Ellis",
                "morgan@lumen.example",
                "555-0103",
                "Creative Director",
                org_ids[2],
                "Lead",
            ),
            (
                "Sam Rivera",
                "sam@harbor.example",
                "555-0104",
                "Managing Director",
                org_ids[3],
                "Customer",
            ),
            (
                "Taylor Kim",
                "taylor@summit.example",
                "555-0105",
                "Partner",
                org_ids[4],
                "Qualified",
            ),
            (
                "Alex Morgan",
                "alex@brightpath.example",
                "555-0106",
                "Head of Sales",
                org_ids[5],
                "Lead",
            ),
            (
                "Casey Jones",
                "casey@cedar.example",
                "555-0107",
                "Technology Lead",
                org_ids[6],
                "Customer",
            ),
            (
                "Riley Chen",
                "riley@apexlabs.example",
                "555-0108",
                "Finance Manager",
                org_ids[0],
                "Qualified",
            ),
            (
                "Jamie Patel",
                "jamie@northwind.example",
                "555-0109",
                "Program Director",
                org_ids[1],
                "Lead",
            ),
            (
                "Robin Bell",
                "robin@lumen.example",
                "555-0110",
                "Account Manager",
                org_ids[2],
                "Customer",
            ),
        ]
        contact_ids = []
        for row in contact_rows:
            result = conn.execute(
                contacts.insert().values(
                    name=row[0],
                    email=row[1],
                    phone=row[2],
                    job_title=row[3],
                    organization_id=row[4],
                    status=row[5],
                    **attribution,
                )
            )
            contact_ids.append(result.inserted_primary_key[0])

        today = fixed_today()
        deal_specs = [
            (
                "Apex platform renewal",
                0,
                1,
                "Negotiation",
                84000,
                75,
                today + timedelta(days=5),
                today,
            ),
            (
                "Northwind rollout",
                1,
                2,
                "Proposal",
                62000,
                50,
                today + timedelta(days=12),
                today,
            ),
            (
                "Lumen brand suite",
                2,
                3,
                "Qualified",
                48000,
                25,
                today + timedelta(days=26),
                today,
            ),
            (
                "Harbor support expansion",
                3,
                4,
                "Won",
                186000,
                100,
                today - timedelta(days=8),
                today - timedelta(days=3),
            ),
            (
                "Summit audit package",
                4,
                5,
                "Lost",
                42000,
                0,
                today - timedelta(days=18),
                today - timedelta(days=14),
            ),
            (
                "Brightpath pilot",
                5,
                6,
                "New",
                36000,
                10,
                today - timedelta(days=4),
                today,
            ),
            (
                "Cedar integration",
                6,
                7,
                "Negotiation",
                118000,
                75,
                today + timedelta(days=20),
                today,
            ),
            (
                "Apex team plan",
                0,
                8,
                "Proposal",
                56000,
                50,
                today + timedelta(days=34),
                today,
            ),
            (
                "Northwind analytics",
                1,
                9,
                "New",
                74000,
                10,
                today - timedelta(days=10),
                today,
            ),
            (
                "Lumen quarterly retainer",
                2,
                10,
                "Won",
                72000,
                100,
                today - timedelta(days=35),
                today - timedelta(days=35),
            ),
            (
                "Harbor POS rollout",
                3,
                4,
                "Qualified",
                92000,
                25,
                today + timedelta(days=45),
                today,
            ),
            (
                "Summit compliance review",
                4,
                5,
                "Proposal",
                51000,
                50,
                today + timedelta(days=60),
                today,
            ),
            (
                "Brightpath expansion",
                5,
                6,
                "Negotiation",
                88000,
                75,
                today + timedelta(days=18),
                today,
            ),
            (
                "Cedar support renewal",
                6,
                7,
                "Won",
                64000,
                100,
                today - timedelta(days=65),
                today - timedelta(days=65),
            ),
            (
                "Apex services add-on",
                0,
                1,
                "New",
                29000,
                10,
                today + timedelta(days=75),
                today,
            ),
            (
                "Northwind training",
                1,
                2,
                "Qualified",
                43000,
                25,
                today + timedelta(days=40),
                today,
            ),
            (
                "Lumen launch campaign",
                2,
                3,
                "Lost",
                78000,
                0,
                today - timedelta(days=45),
                today - timedelta(days=40),
            ),
            (
                "Harbor annual contract",
                3,
                4,
                "Won",
                126000,
                100,
                today - timedelta(days=95),
                today - timedelta(days=95),
            ),
            (
                "Summit risk workshop",
                4,
                5,
                "Won",
                39000,
                100,
                today - timedelta(days=120),
                today - timedelta(days=120),
            ),
            (
                "Cedar equipment lease",
                6,
                7,
                "Proposal",
                97000,
                50,
                today - timedelta(days=2),
                today,
            ),
        ]
        positions = {
            stage: 0
            for stage in ("New", "Qualified", "Proposal", "Negotiation", "Won", "Lost")
        }
        for (
            name,
            org_index,
            contact_index,
            stage,
            value,
            prob,
            expected,
            actual,
        ) in deal_specs:
            position = positions[stage]
            positions[stage] += 1
            conn.execute(
                deals.insert().values(
                    name=name,
                    organization_id=org_ids[org_index],
                    contact_id=contact_ids[contact_index - 1],
                    stage=stage,
                    value=value,
                    probability=prob,
                    expected_close_date=expected,
                    actual_close_date=actual if stage == "Won" else None,
                    position=position,
                    **attribution,
                )
            )

        now = datetime.now(timezone.utc)
        activity_specs = [
            (
                "Call",
                1,
                None,
                "Renewal call; discussed support coverage.",
                now - timedelta(days=1),
                today - timedelta(days=2),
                True,
            ),
            (
                "Email",
                2,
                None,
                "Sent proposal and implementation timeline.",
                now - timedelta(days=2),
                today - timedelta(days=1),
                False,
            ),
            (
                "Note",
                3,
                None,
                "Discovery notes from the leadership meeting.",
                now - timedelta(hours=5),
                today + timedelta(days=2),
                False,
            ),
            (
                "Call",
                4,
                None,
                "Confirmed the rollout schedule.",
                now - timedelta(hours=1),
                today + timedelta(days=4),
                False,
            ),
            (
                "Note",
                None,
                1,
                "Renewal call with the operations team.",
                now - timedelta(days=3),
                today - timedelta(days=1),
                False,
            ),
            (
                "Email",
                None,
                2,
                "Proposal sent for review.",
                now - timedelta(days=5),
                today + timedelta(days=6),
                False,
            ),
        ]
        for (
            kind,
            contact_id,
            deal_id,
            desc,
            happened,
            follow_up,
            done,
        ) in activity_specs:
            conn.execute(
                activities.insert().values(
                    type=kind,
                    contact_id=contact_ids[contact_id - 1] if contact_id else None,
                    deal_id=deal_id,
                    description=desc,
                    happened_at=happened,
                    follow_up_date=follow_up,
                    done=done,
                    **attribution,
                )
            )
    return True


def main():
    reset_database()
    print("Sample data reset at " + str(database_path()))


if __name__ == "__main__":
    main()
