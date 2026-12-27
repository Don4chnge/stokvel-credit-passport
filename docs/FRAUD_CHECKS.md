# Fraud checks

Plain rules point a platform administrator at records worth a second look. A person decides.

| Check | What raises it | Innocent reasons |
| --- | --- | --- |
| Two people approve each other | At least 2 approvals each way | A group with two treasurers |
| Many approvals in under a minute | 10 or more approvals by one person within 60 seconds | The statement was checked first |
| Old payments recorded late as on time | 2 or more payments recorded 45+ days after the stated date, where that date makes them on time | Catching up from a paper book |
| One reference used by different members | The same reference, ignoring spaces and capitals, with a number in it | A family paid in one transfer |
| Very small group with no bank proof | 3 or fewer members, 6 or more approved records, none confirmed by the provider | Small cash groups are common |

The rules look at records created in the last 180 days. They run after each treasurer approval and when an
administrator presses "Check all groups now". The numbers are in `backend/app/risk.py`. They are starting
points chosen by judgement, not measured on real groups, so a pilot must tune them.

## What a check never does

- It never changes a score, a Passport, a payment or a ledger entry.
- Lenders never see it. Lenders see who confirmed the payments: the payment provider or a treasurer.
- It reads no age, gender or other protected attribute.

## People decide

- The administrator sees the evidence, the innocent explanation and any reply, and must write down what they checked.
- An administrator who is part of a check cannot decide it.
- Every flag, decision and reply is in the audit log.
- A member named in a check sees it on their Passport page in plain words, without other people's names, and can
  reply. A reply to a confirmed check opens it again. Checks are part of the member's data download.
- A cleared check opens again only when new records show the same pattern.

## Limits

- Confirming a problem records the decision only. Reversing a payment stays a separate step for the group.
- People working together outside the app, or spreading approvals out over time, are not detected.
- Telling members about a check may also alert someone acting dishonestly. That was chosen for fairness and needs
  legal confirmation before a pilot.
- Rules, not machine learning: there are no confirmed fraud cases to learn from, and a rule can be explained.
