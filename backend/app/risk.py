"""Fraud checks: plain rules that point a person at records worth a second look.

What this does not do matters as much as what it does. A flag never changes a score, a Passport or a payment,
and no lender sees it. A platform administrator reads the evidence, hears the members and decides.
Every rule compares verification behaviour only. No protected attribute is read here.
"""
import re
from collections import defaultdict
from dataclasses import dataclass, field
from datetime import datetime, timedelta

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import Contribution, RiskFlag, Stokvel, StokvelMembership, User, utcnow

WINDOW = timedelta(days=180)
SWAP_EACH_WAY = 2
BULK_COUNT, BULK_SPAN = 10, timedelta(seconds=60)
BACKDATED_COUNT, BACKDATED_GAP = 2, timedelta(days=45)
REFERENCE_MIN = 6
THIN_MEMBERS, THIN_RECORDS = 3, 6

RULES = {
    "swap": {
        "title": "Two people approve each other",
        "why": "Two people who each approve the other's payments could both report payments that never happened.",
        "fair": "Common in groups with two treasurers. Ask for a bank statement line for a few of these payments.",
        "member": "You and another person in this group have approved each other's payments. In small groups that is often normal.",
    },
    "bulk": {
        "title": "Many approvals in under a minute",
        "why": "Nobody can compare ten payments with a bank statement in a minute.",
        "fair": "The treasurer may have checked the statement first and then clicked through the list.",
        "member": "You approved many payments very quickly. You may have checked them all beforehand.",
    },
    "backdated": {
        "title": "Old payments recorded late as on time",
        "why": "Payments reported long after the date they were said to be paid can be used to repair a weak history.",
        "fair": "The group may have been catching up from a paper book. Ask to see the book or the bank slips.",
        "member": "Some payments were recorded long after the date they were paid. You may have been catching up from a paper book.",
    },
    "reference": {
        "title": "One payment reference used by different members",
        "why": "One bank payment should count for one member only.",
        "fair": "A couple or family may have paid together in one transfer.",
        "member": "A payment reference on your record also appears on another member's record. You may have paid together.",
    },
    "thin": {
        "title": "Very small group with no bank proof",
        "why": "A few people who only sign for each other can build a history that nobody outside can check.",
        "fair": "Small cash groups are real and common. Suggest one PayShap payment each to add bank proof.",
        "member": "This group is very small and no payment has been confirmed by a bank or payment provider yet.",
    },
}
REOPEN_AFTER = {"swap": 2, "bulk": 1, "backdated": 2, "reference": 1, "thin": THIN_RECORDS}


@dataclass
class Finding:
    rule: str
    key: str
    subjects: list = field(default_factory=list)       # people the check is about
    contributions: list = field(default_factory=list)  # records to look at
    facts: dict = field(default_factory=dict)


def _swaps(signed):
    by_pair = defaultdict(list)
    for c in signed:
        by_pair[(c.verified_by, c.member_id)].append(c)
    for (a, b), there in by_pair.items():
        back = by_pair.get((b, a), [])
        if str(a) < str(b) and min(len(there), len(back)) >= SWAP_EACH_WAY:
            yield Finding("swap", f"{a}:{b}", [a, b], there + back, {"first_for_second": len(there), "second_for_first": len(back)})


def _bulk(signed):
    by_verifier = defaultdict(list)
    for c in signed:
        by_verifier[c.verified_by].append(c)
    for verifier, rows in by_verifier.items():
        rows.sort(key=lambda c: (c.verified_at, str(c.id)))
        i = 0
        while i < len(rows):
            j = i
            while j + 1 < len(rows) and rows[j + 1].verified_at - rows[i].verified_at <= BULK_SPAN:
                j += 1
            batch = rows[i:j + 1]
            if len(batch) >= BULK_COUNT:
                yield Finding("bulk", f"{verifier}:{batch[0].id}", [verifier], batch, {
                    "approvals": len(batch), "seconds": int((batch[-1].verified_at - batch[0].verified_at).total_seconds()),
                    "periods": len({c.schedule_id for c in batch})})
                i = j + 1
            else:
                i += 1


def _backdated(signed):
    """Recorded long after the stated payment date, where that date also makes the payment count as on time."""
    by_member = defaultdict(list)
    for c in signed:
        if c.paid_at and c.created_at - c.paid_at >= BACKDATED_GAP and (c.paid_at.date() - c.schedule.due_date).days <= 3:
            by_member[c.member_id].append(c)
    for member, rows in by_member.items():
        if len(rows) >= BACKDATED_COUNT:
            yield Finding("backdated", str(member), sorted({member, *(c.verified_by for c in rows)}, key=str), rows, {
                "records": len(rows), "longest_gap_days": max((c.created_at - c.paid_at).days for c in rows)})


def _references(live):
    """Only across different members: people often type the same reference every month for themselves."""
    by_ref = defaultdict(list)
    for c in live:
        ref = re.sub(r"[^A-Z0-9]", "", (c.reference or "").upper())
        if len(ref) >= REFERENCE_MIN and any(ch.isdigit() for ch in ref):
            by_ref[ref].append(c)
    for ref, rows in by_ref.items():
        members = {c.member_id for c in rows}
        if len(members) >= 2:
            yield Finding("reference", ref, sorted(members, key=str), rows, {"reference": rows[0].reference, "members": len(members)})


def _thin(live, active_members):
    verified = [c for c in live if c.status == "verified"]
    if (0 < len(active_members) <= THIN_MEMBERS and len(verified) >= THIN_RECORDS
            and not any(c.verification_method == "provider_confirmed" for c in verified)):
        yield Finding("thin", "group", sorted(active_members, key=str), verified, {"members": len(active_members), "records": len(verified)})


def detect(contributions, active_members) -> list[Finding]:
    """Pure rules. Takes one group's recent records and returns what a person should look at."""
    live = [c for c in contributions if c.status in ("pending", "under_review", "verified")]
    signed = [c for c in live if c.status == "verified" and c.verification_method == "manually_verified" and c.verified_by]
    return [*_swaps(signed), *_bulk(signed), *_backdated(signed), *_references(live), *_thin(live, active_members)]


def scan_stokvel(db: Session, s: Stokvel, now: datetime | None = None) -> int:
    """Store what the rules find. Returns how many flags are new or open again."""
    from .services import audit

    now = now or utcnow()
    rows = db.execute(select(Contribution).where(
        Contribution.stokvel_id == s.id, Contribution.created_at >= now - WINDOW)).scalars().all()
    active = db.execute(select(StokvelMembership.user_id).where(
        StokvelMembership.stokvel_id == s.id, StokvelMembership.status == "active")).scalars().all()
    known = {(f.rule, f.key): f for f in db.execute(select(RiskFlag).where(RiskFlag.stokvel_id == s.id)).scalars()}
    raised = 0
    for hit in detect(rows, active):
        subjects, ids = [str(x) for x in hit.subjects], sorted(str(c.id) for c in hit.contributions)
        flag = known.get((hit.rule, hit.key[:120]))
        if flag is None:
            flag = RiskFlag(stokvel_id=s.id, rule=hit.rule, key=hit.key[:120], subjects=subjects, contributions=ids,
                            facts=hit.facts, status="open", replies={}, detected_at=now)
            try:
                with db.begin_nested():
                    db.add(flag)
            except IntegrityError:  # another request found the same thing first
                continue
            audit(db, None, "risk.flag_raised", "risk_flag", flag.id, {"rule": hit.rule})
            raised += 1
            continue
        fresh = len(set(ids) - set(flag.contributions))
        if flag.status == "open" or fresh >= REOPEN_AFTER[hit.rule]:
            if flag.status != "open":  # a decision covers the records seen then, not everything afterwards
                audit(db, None, "risk.flag_reopened", "risk_flag", flag.id, {"rule": hit.rule, "was": flag.status, "new_records": fresh})
                flag.status, flag.detected_at = "open", now
                flag.reviewed_by = flag.reviewed_at = flag.review_note = None
                raised += 1
            flag.subjects, flag.contributions, flag.facts = subjects, ids, hit.facts
    db.flush()
    return raised


def scan_all(db: Session) -> int:
    return sum(scan_stokvel(db, s) for s in db.execute(select(Stokvel)).scalars().all())


def review(db: Session, flag: RiskFlag, admin: User, decision: str, note: str) -> RiskFlag:
    from .services import audit

    if flag.status != "open":
        raise HTTPException(409, "This check already has a decision.")
    if str(admin.id) in flag.subjects:
        raise HTTPException(403, "You are part of this check. Someone else must decide.")
    flag.status, flag.reviewed_by, flag.reviewed_at, flag.review_note = decision, admin.id, utcnow(), note
    audit(db, admin, f"risk.flag_{decision}", "risk_flag", flag.id, {"rule": flag.rule})
    db.flush()
    return flag


def reply(db: Session, flag: RiskFlag, user: User, note: str) -> RiskFlag:
    """A member gives their side. A reply after a decision puts the check back in front of a person."""
    from .services import audit

    flag.replies = {**(flag.replies or {}), str(user.id): {"note": note, "at": utcnow().isoformat()}}
    if flag.status == "confirmed":
        flag.status = "open"
        flag.reviewed_by = flag.reviewed_at = flag.review_note = None
    audit(db, user, "risk.member_replied", "risk_flag", flag.id)
    db.flush()
    return flag


def flags_about(db: Session, user: User) -> list[RiskFlag]:
    rows = db.execute(select(RiskFlag).join(StokvelMembership, StokvelMembership.stokvel_id == RiskFlag.stokvel_id)
                      .where(StokvelMembership.user_id == user.id).order_by(RiskFlag.detected_at.desc())).scalars().all()
    return [f for f in rows if str(user.id) in f.subjects]


def for_member(flag: RiskFlag, user: User) -> dict:
    """What a member may see: the check, the state and their own reply. Never another person's name or reply."""
    mine = (flag.replies or {}).get(str(user.id))
    return {"id": str(flag.id), "stokvel": flag.stokvel.name, "title": RULES[flag.rule]["title"],
            "explanation": RULES[flag.rule]["member"], "status": flag.status, "detected_at": flag.detected_at.isoformat(),
            "reviewed_at": flag.reviewed_at.isoformat() if flag.reviewed_at else None, "my_reply": mine}


def for_admin(db: Session, flag: RiskFlag) -> dict:
    import uuid

    from .services import money

    people = db.execute(select(User).where(User.id.in_([uuid.UUID(x) for x in flag.subjects]))).scalars().all()
    names = {str(u.id): u.full_name for u in people}
    records = db.execute(select(Contribution).where(Contribution.id.in_([uuid.UUID(x) for x in flag.contributions[:200]]))
                         .order_by(Contribution.verified_at)).scalars().all()
    seen = {u.id: u.full_name for u in db.execute(select(User).where(User.id.in_(
        {c.verified_by for c in records if c.verified_by} | {c.member_id for c in records}))).scalars()}
    rule = RULES[flag.rule]
    return {
        "id": str(flag.id), "rule": flag.rule, "title": rule["title"], "why": rule["why"], "fair": rule["fair"],
        "stokvel": flag.stokvel.name, "is_synthetic": flag.stokvel.is_synthetic, "status": flag.status, "facts": flag.facts,
        "detected_at": flag.detected_at.isoformat(), "people": [names.get(x, "Removed member") for x in flag.subjects],
        "replies": [{"name": names.get(k, "Removed member"), **v} for k, v in (flag.replies or {}).items()],
        "reviewed_at": flag.reviewed_at.isoformat() if flag.reviewed_at else None, "review_note": flag.review_note,
        "records": [{"id": str(c.id), "member": seen.get(c.member_id), "period": c.schedule.period_label, "amount": money(c.amount),
                     "reference": c.reference, "paid_on": c.paid_at.date().isoformat() if c.paid_at else None,
                     "recorded_at": c.created_at.isoformat(), "approved_by": seen.get(c.verified_by),
                     "approved_at": c.verified_at.isoformat() if c.verified_at else None} for c in records[:24]],
        "record_count": len(flag.contributions),
    }
