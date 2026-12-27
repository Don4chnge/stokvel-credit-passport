"""Every kind of stokvel offered on the Start a stokvel page is accepted and kept."""
import re
from pathlib import Path

import pytest

SOURCE = (Path(__file__).resolve().parents[2] / "frontend" / "src" / "lib" / "kinds.ts").read_text(encoding="utf-8")
KINDS = re.findall(r'purpose: "(\w+)"', SOURCE)


def test_the_page_offers_twelve_kinds():
    assert len(KINDS) == len(set(KINDS)) == 12


@pytest.mark.parametrize("purpose", KINDS)
def test_kind_is_stored(make_user, purpose):
    r = make_user().post("/api/v1/stokvels", json={"name": "Kind test", "purpose": purpose, "frequency": "monthly", "contribution_amount": "100.00"})
    assert r.status_code == 201, r.text
    assert r.json()["purpose"] == purpose


def test_unknown_kind_is_refused(make_user):
    r = make_user().post("/api/v1/stokvels", json={"name": "Kind test", "purpose": "casino", "frequency": "monthly", "contribution_amount": "100.00"})
    assert r.status_code == 422
