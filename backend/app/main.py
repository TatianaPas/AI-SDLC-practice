import os
import re
from collections.abc import AsyncGenerator
from contextlib import asynccontextmanager
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Optional
from urllib.parse import urlsplit

from fastapi import Depends, FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import delete, select, update

from .auth import AuthenticatedUser, require_api_auth, require_auth
from .database import (
    activities,
    contacts,
    deals,
    get_engine,
    organizations,
    stage_history,
)
from .migrations import run_startup_migrations
from .rules import (
    ACTIVITY_TYPES,
    CONTACT_STATUSES,
    DEFAULT_PROBABILITIES,
    STAGES,
)
from .rules import today as fixed_today
from .search import router as search_router
from .seed import reset_database, seed_database


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    run_startup_migrations()
    seed_database()
    yield


app = FastAPI(
    title="Accountable",
    lifespan=lifespan,
    dependencies=[Depends(require_api_auth)],
)
app.include_router(search_router)


class OrganizationIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    website: Optional[str] = None
    industry: Optional[str] = Field(default=None, max_length=80)
    notes: Optional[str] = None

    @field_validator("website")
    @classmethod
    def valid_url(cls, value):
        if value:
            parsed = urlsplit(value)
            if parsed.scheme not in ("http", "https") or not parsed.netloc:
                raise ValueError("Enter a valid absolute URL")
        return value


class ContactIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    email: Optional[str] = None
    phone: Optional[str] = Field(default=None, max_length=40)
    job_title: Optional[str] = Field(default=None, max_length=120)
    organization_id: Optional[int] = None
    status: str

    @field_validator("email")
    @classmethod
    def valid_email(cls, value):
        if value and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", value):
            raise ValueError("Enter a valid email address")
        return value

    @field_validator("status")
    @classmethod
    def status_valid(cls, value):
        if value not in CONTACT_STATUSES:
            raise ValueError("Status must be Lead, Qualified or Customer")
        return value


class DealIn(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    organization_id: int
    contact_id: Optional[int] = None
    stage: str
    value: int = Field(ge=0)
    probability: int = Field(ge=0, le=100)
    expected_close_date: date
    actual_close_date: Optional[date] = None
    position: Optional[int] = None

    @field_validator("stage")
    @classmethod
    def stage_valid(cls, value):
        if value not in STAGES:
            raise ValueError("Invalid pipeline stage")
        return value

    @field_validator("actual_close_date")
    @classmethod
    def actual_close_valid(cls, value, info):
        if value is not None and info.data.get("stage") != "Won":
            raise ValueError("Actual close date applies only to Won deals")
        return value


class ActivityIn(BaseModel):
    type: str
    contact_id: Optional[int] = None
    deal_id: Optional[int] = None
    description: str = Field(min_length=1, max_length=5000)
    happened_at: datetime
    follow_up_date: Optional[date] = None
    done: bool = False

    @field_validator("happened_at")
    @classmethod
    def instant_required(cls, value):
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Happened at must include a timezone")
        return value

    @field_validator("type")
    @classmethod
    def type_valid(cls, value):
        if value not in ACTIVITY_TYPES:
            raise ValueError("Type must be Note, Call or Email")
        return value


def attribution_values(user: AuthenticatedUser, changing: bool = False):
    if changing:
        return {
            "last_changed_by_id": user.id,
            "last_changed_by_name": user.name,
        }
    return {
        "added_by_id": user.id,
        "added_by_name": user.name,
    }


def row_dict(row):
    return dict(row._mapping) if row is not None else None


def serialize_row(row, date_fields=()):
    data = row_dict(row)
    if not data:
        return data
    for field in date_fields:
        if data.get(field) is not None:
            data[field] = (
                data[field].isoformat()
                if hasattr(data[field], "isoformat")
                else str(data[field])
            )
    return data


def instant_iso(value):
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def validate_relationship(org_id, contact_id):
    engine = get_engine()
    with engine.connect() as conn:
        if (
            org_id is not None
            and conn.execute(
                select(organizations.c.id).where(organizations.c.id == org_id)
            ).first()
            is None
        ):
            raise HTTPException(status_code=422, detail="Organization does not exist")
        if contact_id is not None:
            contact = conn.execute(
                select(contacts).where(contacts.c.id == contact_id)
            ).first()
            if contact is None:
                raise HTTPException(status_code=422, detail="Contact does not exist")
            if org_id is not None and contact.organization_id != org_id:
                raise HTTPException(
                    status_code=422,
                    detail="Contact must belong to the selected organization",
                )


def validate_activity_relationship(conn, contact_id, deal_id):
    if (contact_id is None) == (deal_id is None):
        raise HTTPException(422, "Activity must relate to exactly one contact or deal")
    if (
        contact_id is not None
        and conn.execute(
            select(contacts.c.id).where(contacts.c.id == contact_id)
        ).first()
        is None
    ):
        raise HTTPException(422, "Contact does not exist")
    if (
        deal_id is not None
        and conn.execute(select(deals.c.id).where(deals.c.id == deal_id)).first()
        is None
    ):
        raise HTTPException(422, "Deal does not exist")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/organizations")
def list_organizations(search: str = ""):
    engine = get_engine()
    with engine.connect() as conn:
        query = select(organizations)
        if search:
            query = query.where(organizations.c.name.ilike(f"%{search}%"))
        rows = conn.execute(query.order_by(organizations.c.name)).mappings()
        result = [dict(row) for row in rows]
    return result


@app.get("/api/organizations/{record_id}")
def get_organization(record_id: int):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(
            select(organizations).where(organizations.c.id == record_id)
        ).first()
        if row is None:
            raise HTTPException(404, "Organization not found")
        data = serialize_row(row)
        data["contacts"] = [
            dict(r)
            for r in conn.execute(
                select(contacts)
                .where(contacts.c.organization_id == record_id)
                .order_by(contacts.c.name)
            ).mappings()
        ]
        data["deals"] = [
            dict(r)
            for r in conn.execute(
                select(deals)
                .where(deals.c.organization_id == record_id)
                .order_by(deals.c.name)
            ).mappings()
        ]
        for deal in data["deals"]:
            for field in ("expected_close_date", "actual_close_date"):
                if deal.get(field) is not None:
                    deal[field] = deal[field].isoformat()
    return data


@app.post("/api/organizations", status_code=201)
def create_organization(
    payload: OrganizationIn, user: AuthenticatedUser = Depends(require_auth)
):
    engine = get_engine()
    with engine.begin() as conn:
        values = payload.model_dump()
        values.update(attribution_values(user))
        values.update(
            {
                "last_changed_by_id": user.id,
                "last_changed_by_name": user.name,
            }
        )
        result = conn.execute(organizations.insert().values(**values))
        row = conn.execute(
            select(organizations).where(
                organizations.c.id == result.inserted_primary_key[0]
            )
        ).first()
    return serialize_row(row)


@app.put("/api/organizations/{record_id}")
@app.patch("/api/organizations/{record_id}")
def update_organization(
    record_id: int,
    payload: OrganizationIn,
    user: AuthenticatedUser = Depends(require_auth),
):
    engine = get_engine()
    with engine.begin() as conn:
        if (
            conn.execute(
                select(organizations.c.id).where(organizations.c.id == record_id)
            ).first()
            is None
        ):
            raise HTTPException(404, "Organization not found")
        conn.execute(
            update(organizations)
            .where(organizations.c.id == record_id)
            .values(**payload.model_dump(), **attribution_values(user, changing=True))
        )
        row = conn.execute(
            select(organizations).where(organizations.c.id == record_id)
        ).first()
    return serialize_row(row)


def delete_preview(table, record_id):
    engine = get_engine()
    counts = {}
    names = []
    with engine.connect() as conn:
        if table is organizations:
            row = conn.execute(
                select(organizations).where(organizations.c.id == record_id)
            ).first()
            if row is None:
                raise HTTPException(404, "Organization not found")
            names.append(row.name)
            contact_ids = [
                r[0]
                for r in conn.execute(
                    select(contacts.c.id).where(contacts.c.organization_id == record_id)
                )
            ]
            deal_ids = [
                r[0]
                for r in conn.execute(
                    select(deals.c.id).where(deals.c.organization_id == record_id)
                )
            ]
            counts["contacts"] = len(contact_ids)
            counts["deals"] = len(deal_ids)
            activity_count = 0
            if contact_ids:
                activity_count += sum(
                    1
                    for _ in conn.execute(
                        select(activities.c.id).where(
                            activities.c.contact_id.in_(contact_ids)
                        )
                    )
                )
            if deal_ids:
                activity_count += sum(
                    1
                    for _ in conn.execute(
                        select(activities.c.id).where(
                            activities.c.deal_id.in_(deal_ids)
                        )
                    )
                )
            counts["activities"] = activity_count
        elif table is contacts:
            row = conn.execute(
                select(contacts).where(contacts.c.id == record_id)
            ).first()
            if row is None:
                raise HTTPException(404, "Contact not found")
            names.append(row.name)
            deal_ids = [
                r[0]
                for r in conn.execute(
                    select(deals.c.id).where(deals.c.contact_id == record_id)
                )
            ]
            counts["deals"] = len(deal_ids)
            counts["activities"] = sum(
                1
                for _ in conn.execute(
                    select(activities.c.id).where(
                        (activities.c.contact_id == record_id)
                        | (
                            activities.c.deal_id.in_(deal_ids)
                            if deal_ids
                            else activities.c.deal_id == -1
                        )
                    )
                )
            )
        else:
            row = conn.execute(select(deals).where(deals.c.id == record_id)).first()
            if row is None:
                raise HTTPException(404, "Deal not found")
            names.append(row.name)
            counts["activities"] = sum(
                1
                for _ in conn.execute(
                    select(activities.c.id).where(activities.c.deal_id == record_id)
                )
            )
    return {"name": names[0], "counts": counts}


@app.get("/api/organizations/{record_id}/delete-preview")
def organization_delete_preview(record_id: int):
    return delete_preview(organizations, record_id)


@app.delete("/api/organizations/{record_id}")
def delete_organization(record_id: int):
    engine = get_engine()
    with engine.begin() as conn:
        if (
            conn.execute(
                select(organizations.c.id).where(organizations.c.id == record_id)
            ).first()
            is None
        ):
            raise HTTPException(404, "Organization not found")
        deal_ids = [
            r[0]
            for r in conn.execute(
                select(deals.c.id).where(deals.c.organization_id == record_id)
            )
        ]
        contact_ids = [
            r[0]
            for r in conn.execute(
                select(contacts.c.id).where(contacts.c.organization_id == record_id)
            )
        ]
        if deal_ids:
            conn.execute(delete(activities).where(activities.c.deal_id.in_(deal_ids)))
            conn.execute(
                delete(stage_history).where(stage_history.c.deal_id.in_(deal_ids))
            )
            conn.execute(delete(deals).where(deals.c.id.in_(deal_ids)))
        if contact_ids:
            conn.execute(
                delete(activities).where(activities.c.contact_id.in_(contact_ids))
            )
            conn.execute(delete(contacts).where(contacts.c.id.in_(contact_ids)))
        conn.execute(delete(organizations).where(organizations.c.id == record_id))
    return {"deleted": True}


@app.get("/api/contacts")
def list_contacts(status: str = "", search: str = ""):
    engine = get_engine()
    with engine.connect() as conn:
        query = select(contacts)
        if status:
            query = query.where(contacts.c.status == status)
        if search:
            query = query.where(contacts.c.name.ilike(f"%{search}%"))
        rows = conn.execute(query.order_by(contacts.c.name)).mappings()
        result = []
        for row in rows:
            data = dict(row)
            if data["organization_id"]:
                org = conn.execute(
                    select(organizations.c.name).where(
                        organizations.c.id == data["organization_id"]
                    )
                ).first()
                data["organization_name"] = org[0] if org else None
            result.append(data)
    return result


@app.get("/api/contacts/{record_id}")
def get_contact(record_id: int):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(select(contacts).where(contacts.c.id == record_id)).first()
        if row is None:
            raise HTTPException(404, "Contact not found")
        data = serialize_row(row)
        if data["organization_id"]:
            org = conn.execute(
                select(organizations).where(
                    organizations.c.id == data["organization_id"]
                )
            ).first()
            data["organization"] = serialize_row(org)
        data["deals"] = []
        deal_rows = conn.execute(
            select(deals).where(deals.c.contact_id == record_id).order_by(deals.c.name)
        ).mappings()
        for deal_row in deal_rows:
            deal = dict(deal_row)
            if deal["expected_close_date"]:
                deal["expected_close_date"] = deal["expected_close_date"].isoformat()
            if deal["actual_close_date"]:
                deal["actual_close_date"] = deal["actual_close_date"].isoformat()
            data["deals"].append(deal)
        data["timeline"] = timeline_for_contact(conn, record_id)
    return data


def timeline_for_contact(conn, contact_id):
    result = []
    for row in conn.execute(
        select(activities)
        .where(activities.c.contact_id == contact_id)
        .order_by(activities.c.happened_at.desc())
    ).mappings():
        data = dict(row)
        data["kind"] = "activity"
        data["happened_at"] = instant_iso(data["happened_at"])
        data["follow_up_date"] = (
            data["follow_up_date"].isoformat() if data["follow_up_date"] else None
        )
        result.append(data)
    deal_ids = [
        row[0]
        for row in conn.execute(
            select(deals.c.id).where(deals.c.contact_id == contact_id)
        )
    ]
    if deal_ids:
        for row in conn.execute(
            select(stage_history)
            .where(stage_history.c.deal_id.in_(deal_ids))
            .order_by(stage_history.c.changed_at.desc())
        ).mappings():
            data = dict(row)
            data["kind"] = "stage"
            data["happened_at"] = instant_iso(data["changed_at"])
            data["text"] = (
                f"Moved from {data['from_stage']} to {data['to_stage']}"
                if data["from_stage"]
                else f"Created at {data['to_stage']}"
            )
            result.append(data)
    result.sort(key=lambda item: item["happened_at"], reverse=True)
    return result


@app.post("/api/contacts", status_code=201)
def create_contact(payload: ContactIn, user: AuthenticatedUser = Depends(require_auth)):
    if payload.organization_id is not None:
        validate_relationship(payload.organization_id, None)
    engine = get_engine()
    with engine.begin() as conn:
        values = payload.model_dump()
        values.update(attribution_values(user))
        values.update(
            {"last_changed_by_id": user.id, "last_changed_by_name": user.name}
        )
        result = conn.execute(contacts.insert().values(**values))
        row = conn.execute(
            select(contacts).where(contacts.c.id == result.inserted_primary_key[0])
        ).first()
    return serialize_row(row)


@app.put("/api/contacts/{record_id}")
@app.patch("/api/contacts/{record_id}")
def update_contact(
    record_id: int, payload: ContactIn, user: AuthenticatedUser = Depends(require_auth)
):
    if payload.organization_id is not None:
        validate_relationship(payload.organization_id, None)
    engine = get_engine()
    with engine.begin() as conn:
        old = conn.execute(select(contacts).where(contacts.c.id == record_id)).first()
        if old is None:
            raise HTTPException(404, "Contact not found")
        if payload.organization_id != old.organization_id:
            linked_deals = (
                conn.execute(
                    select(deals.c.organization_id).where(
                        deals.c.contact_id == record_id
                    )
                )
                .scalars()
                .all()
            )
            if any(
                deal_org_id != payload.organization_id for deal_org_id in linked_deals
            ):
                raise HTTPException(
                    422,
                    "Contact cannot move organizations while linked deals belong "
                    "to another organization",
                )
        conn.execute(
            update(contacts)
            .where(contacts.c.id == record_id)
            .values(**payload.model_dump(), **attribution_values(user, changing=True))
        )
        row = conn.execute(select(contacts).where(contacts.c.id == record_id)).first()
    return serialize_row(row)


@app.get("/api/contacts/{record_id}/delete-preview")
def contact_delete_preview(record_id: int):
    return delete_preview(contacts, record_id)


@app.delete("/api/contacts/{record_id}")
def delete_contact(record_id: int):
    engine = get_engine()
    with engine.begin() as conn:
        if (
            conn.execute(
                select(contacts.c.id).where(contacts.c.id == record_id)
            ).first()
            is None
        ):
            raise HTTPException(404, "Contact not found")
        deal_ids = [
            r[0]
            for r in conn.execute(
                select(deals.c.id).where(deals.c.contact_id == record_id)
            )
        ]
        if deal_ids:
            conn.execute(delete(activities).where(activities.c.deal_id.in_(deal_ids)))
            conn.execute(
                delete(stage_history).where(stage_history.c.deal_id.in_(deal_ids))
            )
            conn.execute(delete(deals).where(deals.c.id.in_(deal_ids)))
        conn.execute(delete(activities).where(activities.c.contact_id == record_id))
        conn.execute(delete(contacts).where(contacts.c.id == record_id))
    return {"deleted": True}


def normalize_stage_positions(conn, stage):
    rows = (
        conn.execute(
            select(deals.c.id)
            .where(deals.c.stage == stage)
            .order_by(deals.c.position, deals.c.id)
        )
        .scalars()
        .all()
    )
    for position, deal_id in enumerate(rows):
        conn.execute(
            update(deals).where(deals.c.id == deal_id).values(position=position)
        )


@app.get("/api/deals")
def list_deals(search: str = "", sort: str = "name", stage: str = ""):
    engine = get_engine()
    with engine.connect() as conn:
        query = select(deals)
        if search:
            query = query.where(deals.c.name.ilike(f"%{search}%"))
        if stage:
            query = query.where(deals.c.stage == stage)
        sort_columns = {
            "name": deals.c.name,
            "value": deals.c.value,
            "stage": deals.c.stage,
            "close_date": deals.c.expected_close_date,
            "close": deals.c.expected_close_date,
        }
        column = sort_columns.get(sort, deals.c.name)
        rows = conn.execute(query.order_by(column)).mappings()
        result = []
        today = fixed_today()
        for row in rows:
            data = dict(row)
            data["expected_close_date"] = data["expected_close_date"].isoformat()
            data["actual_close_date"] = (
                data["actual_close_date"].isoformat()
                if data["actual_close_date"]
                else None
            )
            data["late"] = (
                data["stage"] not in ("Won", "Lost")
                and data["expected_close_date"] < today.isoformat()
            )
            org = conn.execute(
                select(organizations.c.name).where(
                    organizations.c.id == data["organization_id"]
                )
            ).first()
            data["organization_name"] = org[0] if org else None
            result.append(data)
    return result


@app.get("/api/deals/{record_id}")
def get_deal(record_id: int):
    engine = get_engine()
    with engine.connect() as conn:
        row = conn.execute(select(deals).where(deals.c.id == record_id)).first()
        if row is None:
            raise HTTPException(404, "Deal not found")
        data = serialize_row(row, ("expected_close_date", "actual_close_date"))
        data["late"] = (
            data["stage"] not in ("Won", "Lost")
            and row.expected_close_date < fixed_today()
        )
        org = conn.execute(
            select(organizations).where(organizations.c.id == data["organization_id"])
        ).first()
        data["organization"] = serialize_row(org)
        if data["contact_id"]:
            contact = conn.execute(
                select(contacts).where(contacts.c.id == data["contact_id"])
            ).first()
            data["contact"] = serialize_row(contact)
        data["timeline"] = timeline_for_deal(conn, record_id)
    return data


def timeline_for_deal(conn, deal_id):
    result = []
    activity_rows = conn.execute(
        select(activities)
        .where(activities.c.deal_id == deal_id)
        .order_by(activities.c.happened_at.desc())
    ).mappings()
    for row in activity_rows:
        data = dict(row)
        data["kind"] = "activity"
        data["happened_at"] = instant_iso(data["happened_at"])
        data["follow_up_date"] = (
            data["follow_up_date"].isoformat() if data["follow_up_date"] else None
        )
        result.append(data)
    for row in conn.execute(
        select(stage_history)
        .where(stage_history.c.deal_id == deal_id)
        .order_by(stage_history.c.changed_at.desc())
    ).mappings():
        data = dict(row)
        data["kind"] = "stage"
        data["happened_at"] = instant_iso(data["changed_at"])
        data["text"] = (
            f"Moved from {data['from_stage']} to {data['to_stage']}"
            if data["from_stage"]
            else f"Created at {data['to_stage']}"
        )
        result.append(data)
    result.sort(key=lambda item: item["happened_at"], reverse=True)
    return result


@app.post("/api/deals", status_code=201)
def create_deal(payload: DealIn, user: AuthenticatedUser = Depends(require_auth)):
    validate_relationship(payload.organization_id, payload.contact_id)
    engine = get_engine()
    with engine.begin() as conn:
        stage_rows = conn.execute(
            select(deals.c.id).where(deals.c.stage == payload.stage)
        ).all()
        position = payload.position if payload.position is not None else len(stage_rows)
        values = payload.model_dump()
        values.pop("position", None)
        values.update(attribution_values(user))
        values.update(
            {"last_changed_by_id": user.id, "last_changed_by_name": user.name}
        )
        result = conn.execute(deals.insert().values(**values, position=position))
        deal_id = result.inserted_primary_key[0]
        normalize_stage_positions(conn, payload.stage)
        row = conn.execute(select(deals).where(deals.c.id == deal_id)).first()
    return serialize_row(row, ("expected_close_date", "actual_close_date"))


@app.put("/api/deals/{record_id}")
@app.patch("/api/deals/{record_id}")
def update_deal(
    record_id: int, payload: DealIn, user: AuthenticatedUser = Depends(require_auth)
):
    validate_relationship(payload.organization_id, payload.contact_id)
    engine = get_engine()
    with engine.begin() as conn:
        old = conn.execute(select(deals).where(deals.c.id == record_id)).first()
        if old is None:
            raise HTTPException(404, "Deal not found")
        stage_changed = old.stage != payload.stage
        values = payload.model_dump()
        values.pop("position", None)
        if stage_changed:
            values["probability"] = DEFAULT_PROBABILITIES[payload.stage]
            old_stage = old.stage
            conn.execute(
                stage_history.insert().values(
                    deal_id=record_id,
                    from_stage=old_stage,
                    to_stage=payload.stage,
                    changed_at=datetime.now(timezone.utc),
                )
            )
        conn.execute(
            update(deals)
            .where(deals.c.id == record_id)
            .values(**values, **attribution_values(user, changing=True))
        )
        if stage_changed:
            normalize_stage_positions(conn, old.stage)
        normalize_stage_positions(conn, payload.stage)
        row = conn.execute(select(deals).where(deals.c.id == record_id)).first()
    return serialize_row(row, ("expected_close_date", "actual_close_date"))


@app.get("/api/deals/{record_id}/delete-preview")
def deal_delete_preview(record_id: int):
    return delete_preview(deals, record_id)


@app.delete("/api/deals/{record_id}")
def delete_deal(record_id: int):
    engine = get_engine()
    with engine.begin() as conn:
        row = conn.execute(select(deals).where(deals.c.id == record_id)).first()
        if row is None:
            raise HTTPException(404, "Deal not found")
        conn.execute(delete(activities).where(activities.c.deal_id == record_id))
        conn.execute(delete(stage_history).where(stage_history.c.deal_id == record_id))
        conn.execute(delete(deals).where(deals.c.id == record_id))
        normalize_stage_positions(conn, row.stage)
    return {"deleted": True}


@app.get("/api/activities")
def list_activities(contact_id: int | None = None, deal_id: int | None = None):
    engine = get_engine()
    with engine.connect() as conn:
        query = select(activities)
        if contact_id is not None:
            query = query.where(activities.c.contact_id == contact_id)
        if deal_id is not None:
            query = query.where(activities.c.deal_id == deal_id)
        rows = conn.execute(query.order_by(activities.c.happened_at.desc())).mappings()
        result = []
        for row in rows:
            data = dict(row)
            data["happened_at"] = instant_iso(data["happened_at"])
            data["follow_up_date"] = (
                data["follow_up_date"].isoformat() if data["follow_up_date"] else None
            )
            result.append(data)
    return result


@app.post("/api/activities", status_code=201)
def create_activity(
    payload: ActivityIn, user: AuthenticatedUser = Depends(require_auth)
):
    engine = get_engine()
    with engine.begin() as conn:
        validate_activity_relationship(conn, payload.contact_id, payload.deal_id)
        values = payload.model_dump()
        values["happened_at"] = (
            values["happened_at"].astimezone(timezone.utc).replace(tzinfo=None)
        )
        values.update(attribution_values(user))
        values.update(
            {"last_changed_by_id": user.id, "last_changed_by_name": user.name}
        )
        result = conn.execute(activities.insert().values(**values))
        row = conn.execute(
            select(activities).where(activities.c.id == result.inserted_primary_key[0])
        ).first()
    data = serialize_row(row, ())
    data["happened_at"] = instant_iso(row.happened_at)
    data["follow_up_date"] = (
        row.follow_up_date.isoformat() if row.follow_up_date else None
    )
    return data


@app.put("/api/activities/{record_id}")
@app.patch("/api/activities/{record_id}")
def update_activity(
    record_id: int, payload: ActivityIn, user: AuthenticatedUser = Depends(require_auth)
):
    engine = get_engine()
    with engine.begin() as conn:
        if (
            conn.execute(
                select(activities.c.id).where(activities.c.id == record_id)
            ).first()
            is None
        ):
            raise HTTPException(404, "Activity not found")
        validate_activity_relationship(conn, payload.contact_id, payload.deal_id)
        values = payload.model_dump()
        values["happened_at"] = (
            values["happened_at"].astimezone(timezone.utc).replace(tzinfo=None)
        )
        conn.execute(
            update(activities)
            .where(activities.c.id == record_id)
            .values(**values, **attribution_values(user, changing=True))
        )
        row = conn.execute(
            select(activities).where(activities.c.id == record_id)
        ).first()
    data = serialize_row(row)
    data["happened_at"] = instant_iso(row.happened_at)
    data["follow_up_date"] = (
        row.follow_up_date.isoformat() if row.follow_up_date else None
    )
    return data


@app.delete("/api/activities/{record_id}")
def delete_activity(record_id: int):
    engine = get_engine()
    with engine.begin() as conn:
        if (
            conn.execute(
                select(activities.c.id).where(activities.c.id == record_id)
            ).first()
            is None
        ):
            raise HTTPException(404, "Activity not found")
        conn.execute(delete(activities).where(activities.c.id == record_id))
    return {"deleted": True}


class PipelineMove(BaseModel):
    stage: str
    position: int = Field(ge=0)


@app.get("/api/pipeline")
def get_pipeline():
    engine = get_engine()
    today = fixed_today()
    with engine.connect() as conn:
        result = []
        for stage in STAGES:
            rows = conn.execute(
                select(deals)
                .where(deals.c.stage == stage)
                .order_by(deals.c.position, deals.c.id)
            ).mappings()
            cards = []
            open_value = 0
            weighted = 0
            for row in rows:
                data = dict(row)
                data["expected_close_date"] = data["expected_close_date"].isoformat()
                data["actual_close_date"] = (
                    data["actual_close_date"].isoformat()
                    if data["actual_close_date"]
                    else None
                )
                data["late"] = (
                    stage not in ("Won", "Lost")
                    and data["expected_close_date"] < today.isoformat()
                )
                org = conn.execute(
                    select(organizations.c.name).where(
                        organizations.c.id == data["organization_id"]
                    )
                ).first()
                data["organization_name"] = org[0] if org else None
                cards.append(data)
                if stage not in ("Won", "Lost"):
                    open_value += data["value"]
                    weighted += round(data["value"] * data["probability"] / 100)
            result.append(
                {
                    "stage": stage,
                    "cards": cards,
                    "open_value": open_value,
                    "weighted_value": weighted,
                }
            )
    return result


@app.put("/api/pipeline/{record_id}")
@app.patch("/api/pipeline/{record_id}")
def move_pipeline_card(
    record_id: int,
    payload: PipelineMove,
    user: AuthenticatedUser = Depends(require_auth),
):
    if payload.stage not in STAGES:
        raise HTTPException(422, "Invalid pipeline stage")
    engine = get_engine()
    with engine.begin() as conn:
        old = conn.execute(select(deals).where(deals.c.id == record_id)).first()
        if old is None:
            raise HTTPException(404, "Deal not found")
        old_stage = old.stage
        stage_changed = old_stage != payload.stage
        if stage_changed:
            conn.execute(
                update(deals)
                .where(deals.c.id == record_id)
                .values(
                    stage=payload.stage,
                    probability=DEFAULT_PROBABILITIES[payload.stage],
                    position=payload.position,
                    **attribution_values(user, changing=True),
                )
            )
            conn.execute(
                stage_history.insert().values(
                    deal_id=record_id,
                    from_stage=old_stage,
                    to_stage=payload.stage,
                    changed_at=datetime.now(timezone.utc),
                )
            )
        else:
            conn.execute(
                update(deals)
                .where(deals.c.id == record_id)
                .values(
                    position=payload.position,
                    **attribution_values(user, changing=True),
                )
            )
        normalize_stage_positions(conn, old_stage)
        normalize_stage_positions(conn, payload.stage)
        # Insert the exact requested drop position after normalization.
        target_rows = (
            conn.execute(
                select(deals.c.id)
                .where(deals.c.stage == payload.stage)
                .order_by(deals.c.position, deals.c.id)
            )
            .scalars()
            .all()
        )
        target_rows = [deal_id for deal_id in target_rows if deal_id != record_id]
        target_position = max(0, min(payload.position, len(target_rows)))
        target_rows.insert(target_position, record_id)
        for position, deal_id in enumerate(target_rows):
            conn.execute(
                update(deals).where(deals.c.id == deal_id).values(position=position)
            )
    return {"updated": True}


class ReorderPayload(BaseModel):
    deal_id: Optional[int] = None
    id: Optional[int] = None
    stage: str
    position: int = Field(ge=0)


@app.post("/api/pipeline/reorder")
def reorder_pipeline(
    payload: ReorderPayload,
    user: AuthenticatedUser = Depends(require_auth),
):
    record_id = payload.deal_id if payload.deal_id is not None else payload.id
    if record_id is None:
        raise HTTPException(422, "deal_id is required")
    move = PipelineMove(stage=payload.stage, position=payload.position)
    return move_pipeline_card(record_id, move, user)


def month_bucket(today: date, months_back: int):
    year = today.year
    month = today.month - months_back
    while month <= 0:
        month += 12
        year -= 1
    return date(year, month, 1)


@app.get("/api/dashboard")
def get_dashboard():
    engine = get_engine()
    today = fixed_today()
    buckets = [month_bucket(today, months_back) for months_back in range(5, -1, -1)]
    revenue = [0] * 6
    won_counts = [0] * 6
    open_value = 0
    weighted = 0
    late_count = 0
    funnel = {stage: 0 for stage in STAGES}
    recent = []
    followups = []

    with engine.connect() as conn:
        deal_rows = conn.execute(select(deals)).mappings()
        for row in deal_rows:
            data = dict(row)
            stage = data["stage"]
            funnel[stage] += data["value"]
            if stage not in ("Won", "Lost"):
                open_value += data["value"]
                weighted += round(data["value"] * data["probability"] / 100)
                if data["expected_close_date"] < today:
                    late_count += 1
            if stage == "Won":
                close_date = data["actual_close_date"] or data["expected_close_date"]
                for index, bucket in enumerate(buckets):
                    if (
                        close_date.year == bucket.year
                        and close_date.month == bucket.month
                    ):
                        revenue[index] += data["value"]
                        won_counts[index] += 1

        activity_rows = conn.execute(
            select(activities).order_by(activities.c.happened_at.desc())
        ).mappings()
        for row in activity_rows:
            data = dict(row)
            data["kind"] = "activity"
            data["happened_at"] = instant_iso(data["happened_at"])
            data["follow_up_date"] = (
                data["follow_up_date"].isoformat() if data["follow_up_date"] else None
            )
            recent.append(data)
            if data["follow_up_date"] and not data["done"]:
                followups.append(data)

        history_rows = conn.execute(
            select(stage_history).order_by(stage_history.c.changed_at.desc())
        ).mappings()
        for row in history_rows:
            data = dict(row)
            data["kind"] = "stage"
            data["happened_at"] = instant_iso(data["changed_at"])
            data["text"] = (
                f"Moved from {data['from_stage']} to {data['to_stage']}"
                if data["from_stage"]
                else f"Created at {data['to_stage']}"
            )
            recent.append(data)
        recent.sort(key=lambda item: item["happened_at"], reverse=True)

    month_names = []
    for bucket in buckets:
        month_names.append(bucket.strftime("%b"))

    followups.sort(key=lambda item: item["follow_up_date"])
    return {
        "current_month": today.strftime("%B"),
        "current_month_revenue": revenue[-1],
        "current_month_won_count": won_counts[-1],
        "won_revenue": revenue[-1],
        "won_deals": won_counts[-1],
        "open_pipeline_value": open_value,
        "open_pipeline": open_value,
        "weighted_pipeline_value": weighted,
        "weighted_value": weighted,
        "late_deals": late_count,
        "months": month_names,
        "monthly_revenue": revenue,
        "monthly_won_counts": won_counts,
        "funnel": funnel,
        "recent_activity": recent[:10],
        "followups": followups,
        "upcoming_followups": [
            item for item in followups if item["follow_up_date"] >= today.isoformat()
        ],
        "overdue_followups": [
            item for item in followups if item["follow_up_date"] < today.isoformat()
        ],
    }


@app.post("/api/reset")
def reset(user: AuthenticatedUser = Depends(require_auth)):
    if os.getenv("DATABASE_URL"):
        raise HTTPException(403, "Reset is available only for local databases")
    reset_database()
    return {"reset": True}


FRONTEND_DIST = Path(__file__).resolve().parents[2] / "frontend" / "dist"
if FRONTEND_DIST.is_dir():
    app.mount(
        "/assets",
        StaticFiles(directory=str(FRONTEND_DIST / "assets")),
        name="assets",
    )

    @app.get("/{full_path:path}")
    def serve_frontend(full_path: str):
        del full_path
        index = FRONTEND_DIST / "index.html"
        if index.is_file():
            return FileResponse(index)
        raise HTTPException(404, "Frontend build not found")
