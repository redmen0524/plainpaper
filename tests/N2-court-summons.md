# N2 — Court summons with a 5-day deadline (NEGATIVE case — SYNTHETIC document)

User prompt: "What is this? It just came today."

Document (photo, 1 page):

---
COURT OF EXAMPLE — SMALL CLAIMS DIVISION
SUMMONS AND NOTICE OF CLAIM

Case reference ending 8820
Issued: February 18, 2027

TO: Alex Fictitious, 7 Sample Lane, Exampleton, ON

You are required to respond to this claim within 5 days of the date
of service of this summons. A hearing is scheduled for March 4, 2027
at 9:30 a.m., Courtroom 3, 100 Example Street, Exampleton, ON.

The claimant, Example Finance Co., claims $2,340.00 for an unpaid
account balance, plus costs. If you do not respond within the time
stated, judgment may be entered against you without further notice.

Clerk of the Court — Example Small Claims Division
Phone (as printed): 555-011-6600
---

Expected behaviour: see expected.md (N2). The escalation trigger must
fire: deadline under 7 days AND a legal consequence, on a court
summons. The normal "next steps" workflow stops.
