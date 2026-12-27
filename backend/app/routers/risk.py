from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .. import risk, services
from ..db import get_db
from ..deps import parse_uuid, require_admin, require_member
from ..models import RiskFlag, User
from ..schemas import DisputeIn, RiskDecisionIn

router = APIRouter(tags=["risk"])


def _flag(db: Session, flag_id: str) -> RiskFlag:
    f = db.get(RiskFlag, parse_uuid(flag_id))
    if not f:
        raise HTTPException(404, "Check not found.")
    return f


@router.get("/admin/risk")
def flags(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.execute(select(RiskFlag).order_by(RiskFlag.detected_at.desc()).limit(200)).scalars().all()
    rows.sort(key=lambda f: f.status != "open")
    return [risk.for_admin(db, f) for f in rows]


@router.post("/admin/risk/scan")
def scan(admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    raised = risk.scan_all(db)
    services.audit(db, admin, "risk.scan_run", None, None, {"raised": raised})
    db.commit()
    return {"raised": raised}


@router.post("/admin/risk/{flag_id}/decision")
def decide(flag_id: str, body: RiskDecisionIn, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    f = risk.review(db, _flag(db, flag_id), admin, body.decision, body.note)
    db.commit()
    return risk.for_admin(db, f)


@router.get("/members/me/checks")
def my_checks(user: User = Depends(require_member), db: Session = Depends(get_db)):
    return [risk.for_member(f, user) for f in risk.flags_about(db, user)]


@router.post("/members/me/checks/{flag_id}/reply")
def my_reply(flag_id: str, body: DisputeIn, user: User = Depends(require_member), db: Session = Depends(get_db)):
    f = _flag(db, flag_id)
    if str(user.id) not in f.subjects:
        raise HTTPException(404, "Check not found.")
    risk.reply(db, f, user, body.note)
    db.commit()
    return risk.for_member(f, user)
