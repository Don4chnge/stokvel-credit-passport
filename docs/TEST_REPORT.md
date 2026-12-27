# Test report

Last full run on SQLite: 27 December 2026, on Windows with Microsoft Edge through Playwright. The rows marked
PostgreSQL were last run by hand on 10 November 2026; GitHub Actions runs the backend tests on PostgreSQL for
every pull request, so check the pull request for the current result.

| Suite | Command | Result |
| --- | --- | --- |
| Backend on SQLite | `cd backend && pytest -q` | 214 passed |
| Backend on PostgreSQL 16 | `TEST_DATABASE_URL=postgresql://... pytest -q` | 169 passed on 10 November 2026, before later tests were added |
| Migrations | `alembic upgrade head` on PostgreSQL, downgrade to 0001 and upgrade again | Applied both ways |
| Frontend types | `npm run lint` | No errors |
| Frontend unit tests | `npm test` | 39 passed |
| Frontend production build | `npm run build` | Built |
| End to end, desktop | `npm run e2e` | 77 passed |
| Ledger database rule | UPDATE, DELETE and TRUNCATE on `ledger_events` after migration 0003, PostgreSQL 16 | All three rejected |
| Dependency advisories | `npm audit`, `pip-audit -r requirements.txt` | One open: CVE-2026-137940 in Pillow, which arrives through reportlab and has no fixed release yet. The app opens no image files |
| Security checklist, 20 points | `backend/tests/test_hardening.py`, `e2e/06-security.spec.ts`, see SECURITY_CHECKLIST.md | Included in the counts above |
| End to end, mobile (Pixel 7) | `npm run e2e` | 3 passed |

GitHub Actions runs the same commands on every push, plus a secret scan of the full git history and
dependency advisory checks. See `.github/workflows/ci.yml`.

## Coverage map

| Requirement | Where it is tested |
| --- | --- |
| Authentication, password hashing, forged tokens, rate limiting | backend/tests/test_auth.py, e2e/02-auth.spec.ts |
| Role-based access, cross-member and cross-stokvel leakage | backend/tests/test_security.py |
| Contribution creation, verification, idempotency, duplicates | backend/tests/test_contributions.py |
| Payments: pending, success, failure, reversal, duplicate and unsigned webhooks | backend/tests/test_contributions.py, e2e/03 |
| Ledger hashing, links, altered, missing and reordered events, checkpoints, database tampering | backend/tests/test_ledger.py |
| Reversal as a new event, verified records never edited | backend/tests/test_contributions.py |
| Index calculation, bounds, reproducibility, explanations | backend/tests/test_scoring.py |
| Consent creation, scopes, expiry, revocation, access logging, lender limits | backend/tests/test_consent.py, e2e/03 |
| Fairness: independence from age and gender, excluded attributes, small-sample flags | backend/tests/test_scoring.py, test_fairness_and_seed.py |
| Synthetic data: size, consistency, behaviour mix, demo accounts | backend/tests/test_fairness_and_seed.py |
| Navigation, forms, empty states, error states | e2e/01-public.spec.ts, e2e/02-auth.spec.ts |
| Member, treasurer, administrator, lender and platform journeys | e2e/03, e2e/04 |
| Notes and coins change by themselves and can be stopped; every colour keeps readable contrast | frontend/src/__tests__/money.test.tsx, e2e/07-interface.spec.ts |
| Fraud checks: every rule, human decision, member reply, no effect on scores, nothing shown to lenders | backend/tests/test_risk.py, e2e/08-risk.spec.ts |
| Twelve kinds of stokvel | backend/tests/test_group_kinds.py, e2e/07-interface.spec.ts |
| Mobile layout, no sideways scrolling | e2e/responsive.spec.ts |
| Analytics privacy rules | frontend/src/__tests__/analytics.test.ts |
| The 20-point launch checklist, WCAG 2.1 AA scans, keyboard use | e2e/05-compliance.spec.ts, docs/COMPLIANCE.md |
