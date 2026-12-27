"""Fraud checks point a person at a pattern. They never decide anything themselves."""
import uuid
from datetime import date, datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from app import risk, services
from app.models import AuditLog, Contribution, MemberScoreSnapshot, RiskFlag, Stokvel, User
from tests.conftest import contribute

A, B, C, D = (uuid.UUID(int=i) for i in range(1, 5))
T0 = datetime(2026, 6, 25, 9, tzinfo=timezone.utc)


def rec(member, by=None, *, at=T0, paid=None, created=None, due=date(2026, 6, 25), ref=None, status="verified", method=None, period=None):
    paid = paid or at
    return SimpleNamespace(id=uuid.uuid4(), member_id=member, verified_by=by, verified_at=at, paid_at=paid, created_at=created or paid,
                           status=status, verification_method=method or ("manually_verified" if by else "provider_confirmed"),
                           schedule=SimpleNamespace(due_date=due), schedule_id=period or uuid.uuid4(), reference=ref or uuid.uuid4().hex)


def rules(rows, members=(A, B, C, D)):
    return sorted(f.rule for f in risk.detect(rows, list(members)))


def spread(n, make):
    return [make(T0 + timedelta(hours=i)) for i in range(n)]


# ------------------------------------------------------------------ the rules
def test_two_people_approving_each_other():
    rows = spread(2, lambda t: rec(A, B, at=t)) + spread(2, lambda t: rec(B, A, at=t))
    assert rules(rows) == ["swap"]
    assert rules(rows[:3]) == []  # once is not a pattern
    assert rules(spread(9, lambda t: rec(A, B, at=t))) == []  # an ordinary treasurer


def test_many_approvals_in_a_minute():
    fast = [rec(uuid.uuid4(), A, at=T0 + timedelta(seconds=5 * i)) for i in range(10)]
    slow = [rec(uuid.uuid4(), A, at=T0 + timedelta(seconds=20 * i)) for i in range(10)]
    assert rules(fast) == ["bulk"] and rules(slow) == [] and rules(fast[:9]) == []
    hit = risk.detect(fast, [A])[0]
    assert hit.subjects == [A] and hit.facts["approvals"] == 10


def test_old_payments_recorded_late_as_on_time():
    late = lambda **k: rec(B, A, paid=T0, created=T0 + timedelta(days=60), at=T0 + timedelta(days=60), **k)
    assert rules([late(), late()]) == ["backdated"]
    assert rules([late()]) == []
    honest = late(due=date(2026, 5, 25))  # recorded late, and shown as late: nothing gained
    assert rules([honest, honest]) == []


def test_one_reference_for_different_members():
    assert rules([rec(A, ref="FNB 88213-01"), rec(B, ref="fnb8821301")]) == ["reference"]
    assert rules([rec(A, ref="FNB 88213-01"), rec(A, ref="FNB 88213-01")]) == []  # same person every month
    assert rules([rec(A, ref="stokvel"), rec(B, ref="Stokvel")]) == []  # a word, not a bank reference
    assert rules([rec(A, ref="FNB8821301"), rec(B, ref="FNB8821301", status="rejected")]) == []


def test_tiny_group_with_no_bank_proof():
    rows = [rec(m, C, at=T0 + timedelta(hours=i)) for i, m in enumerate([A, B] * 3)]
    assert rules(rows, (A, B, C)) == ["thin"]
    assert rules(rows, (A, B, C, D)) == []
    assert rules([*rows, rec(A)], (A, B, C)) == []  # one bank-confirmed payment is enough


# ------------------------------------------------------------------ people decide
@pytest.fixture
def admin(make_user, db):
    person = make_user("Petra Platform")
    db.get(User, uuid.UUID(person.user["id"])).role = "platform_admin"
    db.commit()
    return person


@pytest.fixture
def flagged(world):
    """Alice and Bob give the same bank reference; the second one raises the flag on approval."""
    for who in ("alice", "bob"):
        r = world[who].post("/api/v1/contributions", headers={"Idempotency-Key": uuid.uuid4().hex}, json={
            "stokvel_id": world["stokvel_id"], "schedule_id": world["schedule_id"], "channel": "self_reported", "reference": "FNB-8821301"})
        assert world["treasurer"].post(f"/api/v1/contributions/{r.json()['id']}/verify").status_code == 200
    return world


def test_flag_is_raised_once_and_changes_no_score(flagged, admin, db):
    found = admin.get("/api/v1/admin/risk").json()
    assert [(f["rule"], f["status"]) for f in found] == [("reference", "open")]
    assert sorted(found[0]["people"]) == ["Alice Member", "Bob Member"] and found[0]["fair"] and found[0]["record_count"] == 2
    alice = uuid.UUID(flagged["alice"].user["id"])
    before = services.compute_score(db, alice)["score"]
    assert admin.post("/api/v1/admin/risk/scan").json() == {"raised": 0}
    r = admin.post(f"/api/v1/admin/risk/{found[0]['id']}/decision", json={"decision": "confirmed", "note": "One transfer on the statement."})
    assert r.status_code == 200 and r.json()["status"] == "confirmed"
    assert services.compute_score(db, alice)["score"] == before
    assert db.query(Contribution).filter_by(member_id=alice, status="verified").count() == 1


def test_only_an_administrator_sees_or_decides(flagged, admin, make_user):
    flag = admin.get("/api/v1/admin/risk").json()[0]["id"]
    decision = {"decision": "cleared", "note": "Paid together, seen on slip."}
    for person in (flagged["alice"], flagged["treasurer"], make_user("Lindo Lender", "lender")):
        assert person.get("/api/v1/admin/risk").status_code == 403
        assert person.post("/api/v1/admin/risk/scan").status_code == 403
        assert person.post(f"/api/v1/admin/risk/{flag}/decision", json=decision).status_code == 403
    assert admin.post(f"/api/v1/admin/risk/{flag}/decision", json={"decision": "cleared", "note": ""}).status_code == 422
    assert admin.post(f"/api/v1/admin/risk/{flag}/decision", json=decision).status_code == 200
    assert admin.post(f"/api/v1/admin/risk/{flag}/decision", json=decision).status_code == 409


def test_member_sees_their_check_and_answers_without_other_names(flagged, admin, db):
    r = flagged["alice"].get("/api/v1/members/me/checks")
    mine = r.json()[0]
    assert mine["status"] == "open" and "Bob" not in r.text and "FNB" not in r.text
    assert flagged["treasurer"].get("/api/v1/members/me/checks").json() == []
    url = f"/api/v1/members/me/checks/{mine['id']}/reply"
    assert flagged["treasurer"].post(url, json={"note": "Not my check."}).status_code == 404
    admin.post(f"/api/v1/admin/risk/{mine['id']}/decision", json={"decision": "confirmed", "note": "One transfer only."})
    assert flagged["alice"].post(url, json={"note": "Bob and I are married and pay together."}).json()["status"] == "open"
    assert "married" not in flagged["bob"].get("/api/v1/members/me/checks").text
    assert admin.get("/api/v1/admin/risk").json()[0]["replies"][0]["name"] == "Alice Member"
    actions = {a for a, in db.query(AuditLog.action)}
    assert {"risk.flag_raised", "risk.flag_confirmed", "risk.member_replied"} <= actions
    assert flagged["alice"].get("/api/v1/members/me/export").json()["checks"][0]["my_reply"]["note"].startswith("Bob and I")


def test_a_cleared_check_opens_again_only_on_new_records(flagged, admin, db):
    flag = admin.get("/api/v1/admin/risk").json()[0]["id"]
    admin.post(f"/api/v1/admin/risk/{flag}/decision", json={"decision": "cleared", "note": "Paid together."})
    assert admin.post("/api/v1/admin/risk/scan").json() == {"raised": 0}
    r = flagged["owner"].post("/api/v1/contributions", headers={"Idempotency-Key": uuid.uuid4().hex}, json={
        "stokvel_id": flagged["stokvel_id"], "schedule_id": flagged["schedule_id"], "channel": "self_reported", "reference": "fnb 8821301"})
    assert r.status_code == 201
    assert admin.post("/api/v1/admin/risk/scan").json() == {"raised": 1}
    again = admin.get("/api/v1/admin/risk").json()
    assert len(again) == 1 and again[0]["status"] == "open" and again[0]["record_count"] == 3


def test_an_administrator_cannot_decide_their_own_check(flagged, admin, db):
    f = db.query(RiskFlag).one()
    f.subjects = [*f.subjects, admin.user["id"]]
    db.commit()
    assert admin.post(f"/api/v1/admin/risk/{f.id}/decision", json={"decision": "cleared", "note": "Nothing here."}).status_code == 403


def test_a_failing_scan_never_blocks_a_payment(world, monkeypatch):
    def boom(*a, **k):
        raise RuntimeError("scan broke")
    monkeypatch.setattr(risk, "scan_stokvel", boom)
    c = contribute(world["alice"], world).json()
    assert world["treasurer"].post(f"/api/v1/contributions/{c['id']}/verify").status_code == 200


def test_lender_sees_proof_mix_and_never_a_flag(flagged, make_user):
    share = flagged["alice"].post("/api/v1/passport/share", json={"scopes": ["totals", "history"], "expires_in_days": 7, "recipient_label": "Example lender"}).json()
    r = make_user("Lindo Lender", "lender").get(f"/api/v1/passport/shared/{share['token']}")
    assert r.json()["totals"]["proof"] == {"bank": 0, "signed": 1}
    assert "risk" not in r.text and "check" not in r.text.lower()


def test_demo_data_shows_every_rule(db):
    from app.seed import seed
    seed(db)
    assert {f.rule for f in db.query(RiskFlag).filter_by(status="open")} == set(risk.RULES)
    assert not [f for f in db.query(RiskFlag) if f.stokvel.name not in ("Ubumbano Savers", "Khanyisa Trio")]
