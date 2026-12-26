"""Groups never run out of periods, and the date a member paid is the date that counts."""
import uuid
from datetime import date, datetime, timedelta, timezone

import pytest
from fastapi import HTTPException

from app import scoring, services
from app.models import AuditLog, Contribution, ContributionSchedule, ScoreModel, Stokvel, utcnow
from tests.conftest import contribute


def _group(db, world):
    return db.get(Stokvel, uuid.UUID(world["stokvel_id"]))


def _due(db, world):
    return sorted(d for d, in db.query(ContributionSchedule.due_date).filter_by(stokvel_id=uuid.UUID(world["stokvel_id"])))


def _pay(actor, world, **body):
    return actor.post("/api/v1/contributions", headers={"Idempotency-Key": uuid.uuid4().hex}, json={
        "stokvel_id": world["stokvel_id"], "schedule_id": world["schedule_id"], "channel": "self_reported", **body})


def test_new_periods_are_added_before_a_group_runs_out(world, db):
    before = _due(db, world)
    later = before[-1] - timedelta(days=5)
    assert services.ensure_schedules(db, _group(db, world), later) == 2
    after = _due(db, world)
    assert len(after) == len(before) + 2 and after[len(before)] == services.next_month(before[-1])
    assert services.ensure_schedules(db, _group(db, world), later) == 0


def test_a_lapsed_group_restarts_without_inventing_missed_periods(world, db):
    last = _due(db, world)[-1]
    today = last + timedelta(days=200)
    assert services.ensure_schedules(db, _group(db, world), today) == 3
    assert not [d for d in _due(db, world) if last < d < today]


def test_weekly_groups_renew_too(make_user, db):
    s = make_user("Wendy Weekly").post("/api/v1/stokvels", json={
        "name": "Friday Savers", "frequency": "weekly", "contribution_amount": "20.00"}).json()
    g = db.get(Stokvel, uuid.UUID(s["id"]))
    last = max(x.due_date for x in g.schedules)
    assert services.ensure_schedules(db, g, last + timedelta(days=1)) == 6


def test_opening_the_member_page_renews_periods(world, db):
    today = utcnow().date()
    db.query(ContributionSchedule).filter(ContributionSchedule.due_date > today + timedelta(days=35)).delete()
    db.commit()
    world["alice"].get("/api/v1/members/me/memberships")
    db.expire_all()
    assert sum(1 for d in _due(db, world) if d >= today) == 3


def test_stated_date_is_used_and_shown_to_the_treasurer(world):
    paid = utcnow().date() - timedelta(days=4)
    assert _pay(world["alice"], world, paid_on=paid.isoformat()).status_code == 201
    row = world["treasurer"].get(f"/api/v1/stokvels/{world['stokvel_id']}/contributions").json()[0]
    assert row["paid_at"][:10] == paid.isoformat()


def test_payment_made_on_time_but_recorded_late_counts_as_on_time(world, db):
    sch = db.get(ContributionSchedule, uuid.UUID(world["schedule_id"]))
    sch.due_date = utcnow().date() - timedelta(days=20)
    for m in _group(db, world).memberships:
        m.joined_on = sch.due_date - timedelta(days=1)
    db.commit()
    cid = _pay(world["alice"], world, paid_on=sch.due_date.isoformat()).json()["id"]
    world["treasurer"].post(f"/api/v1/contributions/{cid}/verify")
    counts = world["alice"].get("/api/v1/members/me").json()["score"]["counts"]
    assert counts["on_time"] == 1 and counts["late"] == 0


@pytest.mark.parametrize("days", [2, -200])
def test_future_and_far_past_dates_are_refused(world, days):
    assert _pay(world["alice"], world, paid_on=(utcnow().date() + timedelta(days=days)).isoformat()).status_code == 422


def test_today_in_south_africa_is_accepted_just_after_midnight():
    now = datetime(2026, 12, 26, 22, 30, tzinfo=timezone.utc)  # 00:30 on the 27th in South Africa
    assert services.paid_on_to_datetime(date(2026, 12, 27), date(2026, 12, 25), now) <= now
    with pytest.raises(HTTPException):
        services.paid_on_to_datetime(date(2026, 12, 28), date(2026, 12, 25), now)


def test_provider_payments_do_not_accept_a_stated_date(world):
    assert _pay(world["alice"], world, channel="payshap_request", paid_on=utcnow().date().isoformat()).status_code == 422


def test_treasurer_corrects_the_date_and_it_is_audited(world, db):
    cid = contribute(world["alice"], world).json()["id"]
    real = (utcnow().date() - timedelta(days=3)).isoformat()
    r = world["treasurer"].post(f"/api/v1/contributions/{cid}/verify", json={"paid_on": real})
    assert r.status_code == 200 and r.json()["paid_at"][:10] == real
    log = db.query(AuditLog).filter_by(action="contribution.date_corrected").one()
    assert log.detail["to"] == real


def test_a_verified_date_cannot_be_changed_by_verifying_again(world, db):
    cid = contribute(world["alice"], world).json()["id"]
    world["treasurer"].post(f"/api/v1/contributions/{cid}/verify")
    before = db.get(Contribution, uuid.UUID(cid)).paid_at
    world["treasurer"].post(f"/api/v1/contributions/{cid}/verify", json={"paid_on": (utcnow().date() - timedelta(days=9)).isoformat()})
    db.expire_all()
    assert db.get(Contribution, uuid.UUID(cid)).paid_at == before


def test_upgrading_the_model_keeps_the_old_version_but_switches_it_off(db):
    db.query(ScoreModel).delete()
    db.add(ScoreModel(version="cri-1.0.0", name="Old", config=scoring.DEFAULT_CONFIG, is_active=True))
    db.commit()
    services.ensure_reference_data(db)
    assert {m.version: m.is_active for m in db.query(ScoreModel)} == {"cri-1.0.0": False, scoring.MODEL_VERSION: True}
